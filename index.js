const express = require('express')
const http = require('http')
const cors = require('cors')
const dotenv = require('dotenv')
const axios = require('axios')
const formData = require('form-data');
const Mailgun = require('mailgun.js')
const nodemailer = require('nodemailer')
const path = require('path')
const cron = require('node-cron')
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

const getEmailTemplate = (day, customerName, token) => {
    const templates = {
        1: {
            subject: '⚠️ Tentamos entregar seu pedido',
            html: `
            <!DOCTYPE html>
            <html lang="pt-br">
            <head><meta charset="UTF-8"><title>Tentativa de Entrega</title>
            <style>
                body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px; }
                .container { background-color: #fff; border: 1px solid #dedede; padding: 20px; margin: auto; max-width: 600px; text-align: center; }
                .button { border-radius: 6px; background-color: #DC003A; color: white !important; border: none; padding: 15px 32px; text-align: center; text-decoration: none; display: inline-block; font-size: 16px; margin: 20px 0; cursor: pointer; }
                .warning { color: #DC003A; font-weight: bold; }
            </style>
            </head>
            <body>
            <div class="container">
                <h1>⚠️ Tentativa de Entrega Não Realizada</h1>
                <p>Olá <strong>${customerName}</strong>,</p>
                <p>Tentamos entregar seu pedido hoje, mas <span class="warning">não encontramos ninguém no endereço cadastrado</span>.</p>
                <p>Para que possamos realizar uma nova tentativa de entrega, é necessário pagar uma taxa de reentrega.</p>
                <a href="${process.env.DOMAIN_FRONT}/?token=${token}&utm_source=email&utm_medium=automacao&utm_campaign=email_dia1" class="button">PAGAR TAXA DE REENTREGA</a>
                <p><small>Acompanhe seu pedido e realize o pagamento para garantir a entrega.</small></p>
            </div>
            </body>
            </html>
            `
        },
        2: {
            subject: '🚨 Urgente: Seu pedido será devolvido em breve',
            html: `
            <!DOCTYPE html>
            <html lang="pt-br">
            <head><meta charset="UTF-8"><title>Urgência - Pedido</title>
            <style>
                body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px; }
                .container { background-color: #fff; border: 1px solid #dedede; padding: 20px; margin: auto; max-width: 600px; text-align: center; }
                .button { border-radius: 6px; background-color: #DC003A; color: white !important; border: none; padding: 15px 32px; text-align: center; text-decoration: none; display: inline-block; font-size: 16px; margin: 20px 0; cursor: pointer; }
                .urgent { color: #DC003A; font-weight: bold; font-size: 18px; }
            </style>
            </head>
            <body>
            <div class="container">
                <h1>🚨 ATENÇÃO: Prazo de Reentrega Expirando</h1>
                <p>Olá <strong>${customerName}</strong>,</p>
                <p class="urgent">Seu pedido será devolvido ao remetente se a taxa de reentrega não for paga nas próximas horas!</p>
                <p>Não perca seu pedido. Realize o pagamento agora para garantir a entrega.</p>
                <a href="${process.env.DOMAIN_FRONT}/?token=${token}&utm_source=email&utm_medium=automacao&utm_campaign=email_dia2" class="button">PAGAR AGORA E GARANTIR ENTREGA</a>
                <p><small>Esta é sua última chance de receber seu pedido.</small></p>
            </div>
            </body>
            </html>
            `
        },
        3: {
            subject: '⏰ ÚLTIMA CHANCE: Pedido volta hoje à tarde',
            html: `
            <!DOCTYPE html>
            <html lang="pt-br">
            <head><meta charset="UTF-8"><title>Última Chance</title>
            <style>
                body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px; }
                .container { background-color: #fff; border: 1px solid #dedede; padding: 20px; margin: auto; max-width: 600px; text-align: center; }
                .button { border-radius: 6px; background-color: #DC003A; color: white !important; border: none; padding: 15px 32px; text-align: center; text-decoration: none; display: inline-block; font-size: 16px; margin: 20px 0; cursor: pointer; }
                .critical { color: #DC003A; font-weight: bold; font-size: 20px; background-color: #fff3cd; padding: 10px; border-radius: 5px; }
            </style>
            </head>
            <body>
            <div class="container">
                <h1>⏰ ÚLTIMA CHANCE!</h1>
                <p>Olá <strong>${customerName}</strong>,</p>
                <p class="critical">SEU PEDIDO SERÁ DEVOLVIDO HOJE ÀS 17h!</p>
                <p>Esta é a <strong>última oportunidade</strong> para pagar a taxa de reentrega e receber seu pedido.</p>
                <p>Após esse horário, seu pedido voltará ao remetente e não poderá ser recuperado.</p>
                <a href="${process.env.DOMAIN_FRONT}/?token=${token}&utm_source=email&utm_medium=automacao&utm_campaign=email_dia3" class="button">SALVAR MEU PEDIDO AGORA</a>
            </div>
            </body>
            </html>
            `
        },
        4: {
            subject: '📦 Seu pedido está em processo de devolução',
            html: `
            <!DOCTYPE html>
            <html lang="pt-br">
            <head><meta charset="UTF-8"><title>Devolução em Andamento</title>
            <style>
                body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px; }
                .container { background-color: #fff; border: 1px solid #dedede; padding: 20px; margin: auto; max-width: 600px; text-align: center; }
                .button { border-radius: 6px; background-color: #DC003A; color: white !important; border: none; padding: 15px 32px; text-align: center; text-decoration: none; display: inline-block; font-size: 16px; margin: 20px 0; cursor: pointer; }
            </style>
            </head>
            <body>
            <div class="container">
                <h1>📦 Pedido em Devolução</h1>
                <p>Olá <strong>${customerName}</strong>,</p>
                <p>Seu pedido foi encaminhado para o setor de devolução, mas você ainda pode <strong>reverter esse processo</strong>!</p>
                <p>Pague a taxa de R$ 27,90 para realizar a tentativa de entrega e evite a perda do seu pedido.</p>
                <a href="${process.env.DOMAIN_FRONT}/?token=${token}&utm_source=email&utm_medium=automacao&utm_campaign=email_dia4" class="button">PAGAR TAXA DE ENTREGA</a>
            </div>
            </body>
            </html>
            `
        },
        5: {
            subject: '💰 Seu pedido será leiloado - Ação urgente necessária',
            html: `
            <!DOCTYPE html>
            <html lang="pt-br">
            <head><meta charset="UTF-8"><title>Leilão de Mercadoria</title>
            <style>
                body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px; }
                .container { background-color: #fff; border: 1px solid #dedede; padding: 20px; margin: auto; max-width: 600px; text-align: center; }
                .button { border-radius: 6px; background-color: #DC003A; color: white !important; border: none; padding: 15px 32px; text-align: center; text-decoration: none; display: inline-block; font-size: 16px; margin: 20px 0; cursor: pointer; }
            </style>
            </head>
            <body>
            <div class="container">
                <h1>💰 AVISO DE LEILÃO</h1>
                <p>Olá <strong>${customerName}</strong>,</p>
                <p>Conforme legislação postal, mercadorias não entregues são encaminhadas para leilão público após 5 dias.</p>
                <p><strong>Seu pedido será leiloado em 48 horas se a taxa não for paga.</strong></p>
                <p>Evite a perda definitiva do seu pedido e pague agora.</p>
                <a href="${process.env.DOMAIN_FRONT}/?token=${token}&utm_source=email&utm_medium=automacao&utm_campaign=email_dia5" class="button">EVITAR LEILÃO - PAGAR TAXA</a>
            </div>
            </body>
            </html>
            `
        },
        6: {
            subject: '⚖️ Aviso de armazenagem',
            html: `
            <!DOCTYPE html>
            <html lang="pt-br">
            <head><meta charset="UTF-8"><title>Aviso de Armazenagem</title>
            <style>
                body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px; }
                .container { background-color: #fff; border: 1px solid #dedede; padding: 20px; margin: auto; max-width: 600px; text-align: center; }
                .button { border-radius: 6px; background-color: #DC003A; color: white !important; border: none; padding: 15px 32px; text-align: center; text-decoration: none; display: inline-block; font-size: 16px; margin: 20px 0; cursor: pointer; }
            </style>
            </head>
            <body>
            <div class="container">
                <h1>⚖️ Aviso de Armazenagem</h1>
                <p>Olá <strong>${customerName}</strong>,</p>
                <p>Seu pedido está ocupando espaço no armazém há mais de 6 dias.</p>
                <p>Pague a taxa de <strong>R$ 27,90</strong> para realizar a tentativa de entrega.</p>
                <a href="${process.env.DOMAIN_FRONT}/?token=${token}&utm_source=email&utm_medium=automacao&utm_campaign=email_dia6" class="button">PAGAR TAXA DE ENTREGA</a>
            </div>
            </body>
            </html>
            `
        },
        7: {
            subject: '🔒 Pedido será descartado - Última notificação',
            html: `
            <!DOCTYPE html>
            <html lang="pt-br">
            <head><meta charset="UTF-8"><title>Aviso Final</title>
            <style>
                body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px; }
                .container { background-color: #fff; border: 1px solid #dedede; padding: 20px; margin: auto; max-width: 600px; text-align: center; }
                .button { border-radius: 6px; background-color: #DC003A; color: white !important; border: none; padding: 15px 32px; text-align: center; text-decoration: none; display: inline-block; font-size: 16px; margin: 20px 0; cursor: pointer; }
                .final { background-color: #DC003A; color: white; padding: 15px; border-radius: 5px; }
            </style>
            </head>
            <body>
            <div class="container">
                <h1>🔒 AVISO FINAL DE DESCARTE</h1>
                <p>Olá <strong>${customerName}</strong>,</p>
                <div class="final">
                    <p><strong>Esta é a última notificação antes do descarte permanente do seu pedido.</strong></p>
                </div>
                <p>Após 7 dias sem retirada, mercadorias são descartadas conforme regulamentação.</p>
                <p>Pague a taxa de R$ 27,90 nas próximas 24 horas para realizar a tentativa de entrega.</p>
                <a href="${process.env.DOMAIN_FRONT}/?token=${token}&utm_source=email&utm_medium=automacao&utm_campaign=email_dia7" class="button">PAGAR TAXA DE ENTREGA</a>
                <p><small>Após 24h, esta será sua última chance.</small></p>
            </div>
            </body>
            </html>
            `
        }
    };

    return templates[day] || templates[7];
};

const sendDailyEmail = async (to, customerName, token, day) => {
    if (!process.env.MAIL_PROVIDER) {
        console.log(`⚠️  Email dia ${day} não enviado - MAIL_PROVIDER não configurado`);
        return true;
    }

    const template = getEmailTemplate(day, customerName, token);
    const mailOptions = {
        from: `Rastreio JADLOG <${process.env.SEND_MAIL}>`,
        to,
        subject: template.subject,
        html: template.html
    };

    const mailProviders = {
        gmail: usingNodemailer,
        mailgun: usingMailgun
    };

    console.log(`📧 Enviando email dia ${day} para ${to}`);
    return mailProviders[process.env.MAIL_PROVIDER](mailOptions);
};

const sendDailyEmails = async () => {
    console.log('🔄 Executando job de emails diários...');
    
    try {
        const transactions = await prisma.transaction.findMany({
            include: {
                customer: true
            }
        });

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (const transaction of transactions) {
            if (!transaction.paidAt || !transaction.customer.email) continue;

            const lastEmailDate = transaction.lastEmailSent ? new Date(transaction.lastEmailSent) : null;
            if (lastEmailDate) {
                lastEmailDate.setHours(0, 0, 0, 0);
            }

            const alreadySentToday = lastEmailDate && lastEmailDate.getTime() === today.getTime();
            
            if (alreadySentToday) continue;

            const currentDay = transaction.lastEmailDay || 0;
            const nextDay = currentDay + 1;
            
            if (nextDay > 7) continue;

            const token = btoa(`${transaction.document};${transaction.customer.email}`);
            const customerName = transaction.customer.name?.split(' ')[0] || 'Cliente';
            
            await sendDailyEmail(
                transaction.customer.email,
                customerName,
                token,
                nextDay
            );

            await prisma.transaction.update({
                where: { id: transaction.id },
                data: {
                    lastEmailSent: new Date(),
                    lastEmailDay: nextDay
                }
            });

            console.log(`✅ Email dia ${nextDay} enviado para ${transaction.customer.email}`);
        }

        console.log('✅ Job de emails diários concluído');
    } catch (error) {
        console.error('❌ Erro no job de emails:', error);
    }
};

cron.schedule('0 10 * * *', sendDailyEmails, {
    timezone: "America/Sao_Paulo"
});

console.log('⏰ Cron job de emails diários configurado (10h todo dia)');

app.post('/api/v1/a681330106f7d54af7effd684fb63b9484858acc/webhook', async (req, res) => {
    const data = req.body

    if (String(data.status).toLowerCase() !== 'approved') return res.json()

    console.log('✅ Pagamento aprovado - Email será enviado pelo sistema diário');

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

        console.log('✅ Transação criada - Email será enviado pelo sistema diário');
        res.status(200).json(transaction);
    } catch (error) {
        console.error('Error creating transaction:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/v1/a681330106f7d54af7effd684fb63b9484858acc/test-daily-emails', async (req, res) => {
    try {
        await sendDailyEmails();
        res.json({ success: true, message: 'Emails diários enviados com sucesso!' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'front/dist', 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => console.log(`Server is running on port ${PORT}`))
