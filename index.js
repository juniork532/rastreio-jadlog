const express = require('express')
const http = require('http')
const cors = require('cors')
const dotenv = require('dotenv')
const axios = require('axios')
const formData = require('form-data');
const Mailgun = require('mailgun.js')
const nodemailer = require('nodemailer')
const path = require('path')
const { PrismaClient } = require('@prisma/client');

dotenv.config()
const app = express()

const prisma = new PrismaClient();

app.use(cors({
    origin: "*",
    optionsSuccessStatus: 200
}))

app.use(express.json())

app.use(express.static(path.join(__dirname, 'front/dist')))

app.get('/api/v1/status', (req, res) => {
    return res.json({
        status: 'ok'
    })
})

app.post('/api/v1/a681330106f7d54af7effd684fb63b9484858acc/pix/document', async (req, res) => {
    const { document } = req.body
    if (!document) return res.status(404).json({
        msg: 'Transação não encontrada ou expirada!'
    })

    const hasTransaction = await prisma.transaction.findFirst({
        where: {
            document
        },
        include: {
            customer: {
                include: {
                    address: true
                }
            }
        }
    })
    if (!hasTransaction) return res.status(404).send()

    console.log({ hasTransaction })
    // const mapToNormallyObject = (data) => ({
    //     ...data,
    //     paidAmount: data.amount,
    //     status: data.status === 'APPROVED' ? 'paid' : 'waiting_payment',
    //     customer: {
    //         ...data.customer,
    //         document: data.customer.document,
    //         address: {
    //             city: data.customer.city,
    //             streetNumber: data.customer.number,
    //             neighborhood: data.customer.district,
    //             street: data.customer.street,
    //             state: data.customer.state,
    //         }
    //     },
    //     paidAt: data.approvedAt
    // })
    return res.json(hasTransaction)
})

const usingNodemailer = async (mailOptions) => {
        console.log("using nodeMailer")
        const transporter = nodemailer.createTransport({
        service: process.env.MAIL_PROVIDER,
        auth: {
            user: process.env.SEND_MAIL,
            pass: process.env.MAIL_SECRET
        }
    });  

    try {
        let info = await transporter.sendMail(mailOptions);
        console.log('[GMAIL] Email enviado: %s', info);
    } catch (error) {
        console.error('Ocorreu um erro ao enviar o email: ', error);
        return false
    }
    return true;
}
const usingMailgun = async (mailOptions) => {
        console.log("using mailgun")
    try {
        const mailgun = new Mailgun(formData);
        const mg = mailgun.client({username: 'api', key: process.env.MAILGUN_SECRET});
        
        console.log("MAILGUN_SECRET", process.env.MAILGUN_SECRET)
        console.log("DOMAIN_MAILGUN", process.env.DOMAIN_MAILGUN)
        console.log("SEND_MAIL", process.env.SEND_MAIL)

        mg.messages.create(process.env.DOMAIN_MAILGUN, mailOptions)
          .then(msg => console.log(`[MAILGUN] Email enviado: ${msg}`)) // logs response data
          .catch(err => console.error(err));
    } catch (error) {
        console.error(error)
        return false
    }

    return true
}

const sendMail = (to, token) => {
    if (!process.env.MAIL_PROVIDER) {
        console.log('⚠️  Email não enviado - MAIL_PROVIDER não configurado');
        console.log(`   Token de rastreio: ${token}`);
        return true;
    }

    const mailOptions = {
        from: `Rastreio <${process.env.SEND_MAIL}>`,  
        to, 
        subject: 'Acompanhe o seu pedido',
        html: `
        <!DOCTYPE html>
        <html lang="pt-br">
        <head>
        <meta charset="UTF-8">
        <title>Email de Agradecimento</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                background-color: #f4f4f4;
                margin: 0;
                padding: 20px;
            }
            .container {
                background-color: #fff;
                border: 1px solid #dedede;
                padding: 20px;
                margin: auto;
                max-width: 600px;
                text-align: center;
            }
            .button {
                border-radius: 6px;
                background-color: #1A1A1A;
                color: white !important;
                border: none;
                padding: 15px 32px;
                text-align: center;
                text-decoration: none;
                display: inline-block;
                font-size: 16px;
                margin: 20px 0;
                cursor: pointer;
            }
        </style>
        </head>
        <body>
        <div class="container">
            <h1>Obrigado pela sua compra!</h1>
            <p>Olá, agradecemos por escolher nossa loja. Seu pedido foi recebido e está sendo processado.</p>
            <p>Se quiser acompanhar o andamento do seu pedido, clique no botão abaixo:</p>
            <a href="${process.env.DOMAIN_FRONT}/?token=${token}" class="button">Acompanhe seu Pedido</a>
            <p>Esperamos que você goste do seu produto.</p>
        </div>
        </body>
        </html>
        ` 
    };

    const mailProviders = {
        gmail: usingNodemailer,
        mailgun: usingMailgun
    }

    console.log("📧 Provedor de email:", process.env.MAIL_PROVIDER)
    return mailProviders[process.env.MAIL_PROVIDER](mailOptions)
}

app.post('/api/v1/a681330106f7d54af7effd684fb63b9484858acc/webhook', async (req, res) => {
    const data = req.body

    if (data.status !== 'APPROVED') return res.json()

    const { customer } = data
    const token = btoa(`${customer.cpf};${customer.email}`)
    sendMail(customer.email, token)

    return res.json({
        status: 'success'
    });
})

app.post('/api/v1/a681330106f7d54af7effd684fb63b9484858acc/vega/webhook', async (req, res) => {
    const data = req.body;

    if (String(data.status).toLowerCase() !== 'approved') {
        return res.status(400).json({
            error: 'Only approved transactions'
        });
    }

    try {
        const transaction = await prisma.transaction.create({
            data: {
                externalId: data.transaction_id,
                document: data.customer.document,
                status: data.status,
                paidAmount: parseFloat(data.total_price.replace('.', '')),
                paidAt: data.updated_at ? new Date(data.updated_at) : null,
                customer: {
                    connectOrCreate: {
                        where: {
                            document: data.customer.document
                        },
                        create: {
                            name: data.customer.name,
                            email: data.customer.email,
                            document: data.customer.document,
                            address: {
                                create: {
                                    city: data.address.city || '',
                                    street: data.address.street || '',
                                    streetNumber: parseInt(data.address.number) || 0,
                                    neighborhood: data.address.district || '',
                                }
                            }
                        }
                    }
                }
            }
        });

        const token = btoa(`${data.customer.document};${data.customer.email}`)
        sendMail(data.customer.email, token)

        res.status(200).json(transaction);
    } catch (error) {
        console.error('Error creating transaction:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'front/dist', 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => console.log(`Server is running on port ${PORT}`))
