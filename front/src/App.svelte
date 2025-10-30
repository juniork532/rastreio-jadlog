<script>
  import ky from 'ky';
  import axios from 'axios';
  import { fly } from 'svelte/transition';
  import { add, format, isAfter, isBefore, isEqual } from 'date-fns';
  import { ptBR } from 'date-fns/locale';
  import { onMount } from 'svelte';

  onMount(() => {
    const script = document.createElement('script');
    script.src = 'https://cdn.utmify.com.br/scripts/utms/latest.js';
    script.setAttribute('data-utmify-prevent-xcod-sck', '');
    script.setAttribute('data-utmify-prevent-subids', '');
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
  });

  let urlParams = new URLSearchParams(window.location.search);
  $: token = urlParams.get('token');

  $: customerDocument = token ? atob(token).split(';')[0] : '';
  $: orderId = token ? atob(token).split(';')[1] : '';
  $: noCode = token ? true : false;

  $: if (token && orderId && customerDocument) {
    onSubmit({ preventDefault: () => {} });
  }
  const cpfMask = (value) => {
    return value
      .replace(/\D/g, '') // substitui qualquer caracter que nao seja numero por nada
      .replace(/(\d{3})(\d)/, '$1.$2') // captura 2 grupos de numero o primeiro de 3 e o segundo de 1, apos capturar o primeiro grupo ele adiciona um ponto antes do segundo grupo de numero
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1'); // captura 2 numeros seguidos de um traço e não deixa ser digitado mais nada
  };

  function validarCPF(cpf) {
    cpf = cpf.replace(/[^\d]+/g, '');
    if (cpf == '') return false;
    // Elimina CPFs invalidos conhecidos
    if (
      cpf.length != 11 ||
      cpf == '00000000000' ||
      cpf == '11111111111' ||
      cpf == '22222222222' ||
      cpf == '33333333333' ||
      cpf == '44444444444' ||
      cpf == '55555555555' ||
      cpf == '66666666666' ||
      cpf == '77777777777' ||
      cpf == '88888888888' ||
      cpf == '99999999999'
    )
      return false;
    // Valida 1o digito
    let addX = 0;
    for (let i = 0; i < 9; i++) addX += parseInt(cpf.charAt(i)) * (10 - i);
    let rev = 11 - (addX % 11);
    if (rev == 10 || rev == 11) rev = 0;
    if (rev != parseInt(cpf.charAt(9))) return false;
    // Valida 2o digito
    addX = 0;
    for (let i = 0; i < 10; i++) addX += parseInt(cpf.charAt(i)) * (11 - i);
    rev = 11 - (addX % 11);
    if (rev == 10 || rev == 11) rev = 0;
    if (rev != parseInt(cpf.charAt(10))) return false;
    return true;
  }

  const dontHasCode = () => {
    noCode = true;
  };

  const onKeyDocument = (e) => {
    if (customerDocument.length > 18) return;
    customerDocument = e.target.value;
  };

  $: maskedDocument = cpfMask(customerDocument);

  let showModalError = false;
  let loading = false;
  let order = null;
  let proximityCity = 'São Paulo - SP';
  async function searchNearbyCities(cityName) {
      try {
          // Passo 1: Buscar a cidade base
          const cityResponse = await axios.get('https://nominatim.openstreetmap.org/search', {
              params: {
                  q: cityName,
                  format: 'json',
                  limit: 1
              }
          });

          const city = cityResponse.data[0];
          const lat = parseFloat(city.lat);
          const lon = parseFloat(city.lon);

          // Passo 2: Definir a viewbox (caixa de visualização)
          const delta = 1; // Ajuste o delta para definir o raio de busca
          const viewbox = `${lon-delta},${lat+delta},${lon+delta},${lat-delta}`;

          // Passo 3: Buscar cidades dentro da viewbox
          const nearbyCitiesResponse = await axios.get('https://nominatim.openstreetmap.org/search', {
              params: {
                  viewbox: viewbox,
                  q: 'city',
                  format: 'json',
                  bounded: 1,
                  limit: 10,
                  extratags: 1,
                  namedetails: 1
              }
          });

          // Filtrar resultados que são cidades
          const nearbyCities = nearbyCitiesResponse.data.filter(result => 
              result.type === 'city' || result.type === 'town' || result.type === 'village'
          );

          return nearbyCities;
      } catch (error) {
          console.error(error);
          return [];
      }
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    loading = true;
    let res;
    console.log({ customerDocument })
    try {
      res = await ky
        .post(
          `${import.meta.env.VITE_API_URL}/pix/document`,
          {
            json: {
              document: customerDocument.replace(/\D/g, ''),
            },
          }
        )
        .json();
      if (!res?.paidAt) res = null;
    } catch (err) {
      res = null;
      setTimeout(() => {
        loading = false
      }, 5000)
      return;
    }

    order = res;
    searchNearbyCities(order.customer.address.city).then(cities => {
      const proximityIdx = cities.length < 2 ? 0 : parseInt((cities.length / 2) + 1)
      const proximity = cities[proximityIdx]
      if (proximity?.name) {
        proximityCity = proximity.name
      } else {
        proximityCity = 'São Paulo - SP'
      }
    });
    setTimeout(() => {
      loading = false;
    }, 2000);
  };

  const objStatus = {
    waiting_payment: 'Aguardando pagamento',
    approved: 'Pago',
  };
  $: preparing = add(new Date(order?.paidAt), { hours: 6 });
  $: in_transit = add(new Date(order?.paidAt), { hours: 12 });
  $: in_transit_2 = add(new Date(order?.paidAt), { hours: 18 });
  $: in_transit_3 = add(new Date(order?.paidAt), { days: 2 });
  $: sending = add(new Date(order?.paidAt), { days: 2, hours: 12 });
  $: error = add(new Date(order?.paidAt), { days: 3 });

  $: now = new Date();

  $: status =
  isBefore(now, preparing)
    ? 'preparing'
    : isBefore(now, in_transit)
    ? 'in_transit'
    : isBefore(now, in_transit_2)
    ? 'in_transit_2'
    : isBefore(now, in_transit_3)
    ? 'in_transit_3'
    : isBefore(now, sending)
    ? 'sending'
    : 'error';

  let errorNumber = 1;
  $: if (status === 'error' && !loading && order) {
    showModalError = true
    if (!localStorage.getItem('firstTry')) {
      errorNumber = 1
      localStorage.setItem('firstTry', new Date().toISOString().split('T')[0])
    } else if (!localStorage.getItem('secondTry')) {
      const isValid = localStorage.getItem('firstTry') !== new Date().toISOString().split('T')[0]
      if (isValid) {
        errorNumber = 2
        localStorage.setItem('secondTry', new Date().toISOString().split('T')[0])
      }
    } else if (!localStorage.getItem('thirdTry')) {
      const isValid = localStorage.getItem('secondTry') !== new Date().toISOString().split('T')[0]
      if (isValid) {
        errorNumber = 3
        localStorage.setItem('thirdTry', new Date().toISOString().split('T')[0])
      }
    }
  }

  let checkoutUrl = `${import.meta.env.VITE_CHECKOUT_URL}`
</script>

<div class="app-wrapper">
{#if showModalError}
  <div class="float-modal" transition:fly={{ y: -20 }}>
    <img src="/close-red.svg" alt="" class="close-btn" on:click={() => showModalError = !showModalError}>
    <img src="/banner-rastreio.png" alt="">
    <div class="float-modal-body">
      <h2><span class="high-text">{order?.customer?.name?.split(' ')[0]}</span>, tentamos realizar a entrega e não tinha ninguém presente na residência</h2>

      <p>Aperte no botão para realizar a <span class="high-text">{errorNumber === 1 ? 'segunda tentativa' : errorNumber === 2 ? 'terceira tentativa' : errorNumber === 3 ? 'quarta tentativa' : 'quinta tentativa'}</span></p>
      <button class="btn-cta" on:click={() => window.location.href = checkoutUrl}>
        REALIZAR TENTATIVA DE ENTREGA
      </button>
    </div>

  </div>
  <div class="float-modal-overlay"></div>
{/if}


{#if !loading && !order}
<main>
  <img src="/banner-jadlog.png" alt="" />

  <div class="card-form">
    <h1>Rastreie sua Compra</h1>

    <p>Deseja acompanhar seu objeto?</p>
    <p>Digite seu CPF/CNPJ ou código de rastreamento</p>
    <input class="mt-10" type="text" bind:value={customerDocument} placeholder="AA123456785BR">
    <div class="divisor-low"></div>
    <button class="btn-cta" on:click={onSubmit}>
      Consultar
    </button>

    <div class="footer-infos">
      <img src="/lock.png" alt="">
      <p>Seus dados serão respeitados de acordo com nossa <span class="high-text">politíca de privacidade</span></p>
    </div>
  </div>
</main>
{:else if loading}
<main class="loading-page">
  <img src="/logo-jadlog.png" alt="">
  {#if order}
  <h1>Olá, {order?.customer?.name?.split(' ')[0]}</h1>
  <p>Estamos procurando seus dados no sistema da <b>JADLOG</b></p>
  {:else}
  <h1>Olá!</h1>
  <p>Não estamos encontrando seus dados no sistema da <b>JADLOG</b></p>
  {/if}
  <div class="loader"></div>
</main>
{:else if !loading && order}
<main class="result-page">
  <nav class="branding">
    <img src="/logo-jadlog.png" alt="">
  </nav>

  <section class="card-resume">
    <header>
      <h2>Seus pedidos</h2>
      <p class="qtd-badge">1</p>
    </header>
    <div class="divisor-low mt-10">
    </div>
    <div class="order-customer">
      <img src="/user.png" alt="" />
      <div class="order-customer-text">
        <p class="name">
          {order.customer.name.split(' ')[0]}
          {order.customer.name.split(' ')[1] ?? ''}
          {order.customer.name.split(' ')[2] ?? ''}
        </p>
        <p class="email">{order.customer.email}</p>
      </div>
    </div>
    <div class="order-row">
      <h4>Valor da compra</h4>
      <p>
        {(order.paidAmount / 100).toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL',
        })}
      </p>
    </div>
    <div class="divisor-low mt-5 mb-5"></div>
    <div class="order-status">
      <div class="order-row">
        <h4>Status do pedido</h4>
        <p class="status">
          {objStatus[order.status]} <img src="/success.png" alt="" />
        </p>
      </div>
      <div class="order-row">
        <h4>Entrega em</h4>
        <p>
          {format(add(new Date(order.paidAt), { days: 7 }), 'dd MMM', {
            locale: ptBR,
          })}
        </p>
      </div>
    </div>
  </section>

  <section class="card-resume-tracking">
    <header>
      <h2>Rastreamento</h2>
    </header>
    <div class="divisor-low mt-10">
    </div>

    <div class="timeline" class:error={status === 'error'}>
      <div class="timeline-item">
          <div class="circle" class:completed-green={status === 'delivered'}></div>
          <div class="timeline-content">
              <p><strong>Chega no seu endereço</strong></p>
              <p>{order.customer.address?.street}
              {order.customer.address?.streetNumber}, {order.customer.address
                ?.neighborhood} - {order.customer.address?.city}</p>
          </div>
      </div>

      <div class="timeline-item" class:hidden={status !== 'error'}>
        <div class="circle" class:completed-error={status === 'error'}></div>
        <div class="timeline-content">
            <p><strong>Carteiro não atendido</strong></p>
            <p>Será necessário pagar uma taxa para uma <span class="high-text">segunda tentativa de entrega</span></p>
        </div>
      </div>

      <div class="timeline-item">
          <div class="circle" class:completed-green={['sending', 'error'].includes(status)}></div>
          <div class="timeline-content">
              <p><strong>Saiu para entrega</strong></p>
              <p>Objeto saiu para entrega ao destinatário</p>
          </div>
      </div>
      
      <div class="timeline-item">
          <div class="circle" class:completed-green={['sending', 'in_transit_3', 'error'].includes(status)}></div>
          <div class="timeline-content">
              <p><strong>Objeto chegou na Unidade de Tratamento</strong></p>
              <p>Chegou na Unidade de Tratamento de {order.customer.address.city}</p>
          </div>
      </div>
      <div class="timeline-item">
          <div class="circle" class:completed-green={['sending', 'in_transit_3', 'in_transit_2', 'error'].includes(status)}></div>
          <div class="timeline-content">
              <p><strong>Objeto chegou na Unidade de Tratamento</strong></p>
              <p>Chegou na Unidade de Tratamento de {proximityCity}</p>
          </div>
      </div>
      <div class="timeline-item">
          <div class="circle" class:completed-green={['sending', 'in_transit_3', 'in_transit_2', 'in_transit', 'error'].includes(status)}></div>
          <div class="timeline-content">
              <p><strong>Em transporte</strong></p>
              <p>Para Unidade de Tratamento de {proximityCity}</p>
          </div>
      </div>
      <div class="timeline-item">
          <div class="circle completed-green"></div>
          <div class="timeline-content">
              <p><strong>Objeto Postado</strong></p>
              <p>Curitiba - PR</p>
          </div>
      </div>
  </div>

  </section>

  {#if status === 'error'}
  <section class="card-resume card-resume-error">
    <header>
      <h2>Status da entrega</h2>
      <p><img src="/siren.svg" alt="">Pendente</p>
    </header>
    <div class="divisor-low mt-5 mb-5"></div>
    <p class="first-p">Tentamos realizar uma entrega, e não tinha ninguém na residência.</p>
    <p>Solicitamos a gentileza de realizar o pagamento para <span class="high-text">efetuar a {errorNumber === 1 ? 'SEGUNDA TENTATIVA' : errorNumber === 2 ? 'TERCEIRA TENTATIVA' : errorNumber === 3 ? 'QUARTA TENTATIVA' : 'QUINTA TENTATIVA'} DE ENTREGA</span></p>
    <small>O pagamento deve ser feito clciando no botão abaixo:</small>
    <button class="btn-cta" on:click={() => window.location.href = checkoutUrl}>
      REALIZAR TAXA DE ENTREGA
    </button>
    <p class="prazo-entrega">PRAZO DE ENTREGA APÓS O PAGAMENTO: <span class="high-text">DIA SEGUINTE</span></p>
  </section>
  {/if}
</main>
{/if}
</div>

<style>
  * {
    --main-color: #C90136;
    --bg-main-color: #DC003A;
  }
  
  :global(html), :global(body) {
    overflow-x: hidden !important;
    max-width: 100vw !important;
    position: relative;
  }
  
  :global(*) {
    max-width: 100%;
  }
  
  :global(img) {
    max-width: 100%;
    height: auto;
  }
  
  .app-wrapper {
    width: 100%;
    max-width: 100vw;
    overflow-x: hidden;
    position: relative;
  }
  
  .loader {
    margin-top: 82px;
    --d:22px;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    color: #25b09b;
    box-shadow: 
      calc(1*var(--d))      calc(0*var(--d))     0 0,
      calc(0.707*var(--d))  calc(0.707*var(--d)) 0 1px,
      calc(0*var(--d))      calc(1*var(--d))     0 2px,
      calc(-0.707*var(--d)) calc(0.707*var(--d)) 0 3px,
      calc(-1*var(--d))     calc(0*var(--d))     0 4px,
      calc(-0.707*var(--d)) calc(-0.707*var(--d))0 5px,
      calc(0*var(--d))      calc(-1*var(--d))    0 6px;
    animation: l27 1s infinite steps(8);
  }
  @keyframes l27 {
    100% {transform: rotate(1turn)}
  }

  /* NEW CSS */
  .prazo-entrega {
    font-size: 12px !important;
    font-weight: 600 !important;
    margin-top: 5px !important;
  }
  .first-p {
    margin-top: 10px !important;

  }
  main * {
    color: #000000;
    font-family: 'Poppins';
  }

  .timeline {
    position: relative;
    margin: 20px auto;
    width: 100%;
    height: 380px;
    margin-left: 12px;
    margin-bottom: 50px !important;
    border-left: 4px solid var(--bg-main-color);
}
.timeline.error {
  height: 450px;
}
.timeline-item {
    position: relative;
    padding-left: 2px;
    margin-bottom: 20px;
}
.timeline-item.hidden {
  display: none;
}

.timeline-item .circle {
    position: absolute;
    left: -12px;
    top: 0;
    width: 24px;
    height: 24px;
    background-color: #dddddd;
    border-radius: 50%;
    z-index: 1;
}


.timeline-item .completed-green {
    background-color: #00A650;
    background-image: url(/correct.svg);
    background-repeat: no-repeat;
    background-position: center;
  }
.timeline-item .completed-error {
  background-color: var(--bg-main-color);
  background-image: url(/close.svg);
  background-repeat: no-repeat;
  background-position: center;
}

.timeline-content {
    margin-left: 20px;
}

.timeline-content p {
    margin: 0;
}
.timeline-content p:first-child {
  font-size: 16px !important;
  line-height: 24px !important;
  font-weight: 700 !important;
}
.timeline-content p:last-child {
  font-size: 12px;
  font-weight: 400;
}

.timeline-content .info {
    color: #ff0054;
    font-size: 12px;
}

  .card-resume-tracking {
    border: 1px solid #E7E7E7;
    padding: 10px 12px;
    margin: 18px 10px;
    border-radius: 10px;
  }
  .card-resume-tracking header h2 {
    margin: 0px;
    font-weight: 500;
    font-family: 24px;
    line-height: 36px;
  }

  .card-resume {
    border: 1px solid #E7E7E7;
    padding: 10px 12px;
    margin: 24px 25px;
    border-radius: 10px;
  }
  .card-resume-error h2 {
    font-size: 20px;
  }
  .card-resume-error header p {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 20px;
    font-weight: 500;
    margin-bottom: 0px !important;
    color: #DC003A;
  }
  .card-resume-error .btn-cta {
    padding: 12px 10px;
  }
  .card-resume-error p {
    font-size: 16px;
    font-weight: 500;
    text-align: center;
    margin-bottom: 18px !important;
  }
  .card-resume-error small {
    text-align: center;
    font-weight: 500;
    font-size: 12px;
    margin-bottom: 5px;
    display: block;
  }
  .card-resume h2 {
    margin: 0px;
    font-weight: 500;
  }
  .card-resume header, .card-resume-tracking header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .card-resume-tracking header {
    justify-content: center;
  }
  .card-resume p, .card-resume-tracking p {
    margin: 0px;
  }
  .qtd-badge {
    background: var(--bg-main-color);
    color: #fff;
    font-weight: bolder;
    font-family: 16px;
    padding: 5px 10px;
    border-radius: 100%;
    width: 35px;
    height: 35px;
    display: flex;
    justify-content: center;
  }

  .result-page {
  }
  .result-page nav.branding {
    background: var(--bg-main-color);
    display: flex;
    justify-content: center;
  }
  .result-page nav.branding img {
    width: 139px;
    height: 70px;
  }
  .loading-page {
    background: var(--main-color);
    display: flex;
    height: 100vh;
    flex-direction: column;
    align-items: center;
  }
  .loading-page * {
    color: #fff;
  }
  .loading-page h1 {
    margin: 0px;
    font-size: 24px;
  }
  .loading-page p {
    margin: 0px;
    font-size: 24px;
    font-weight: 300;
    font-family: 'Poppins';
    text-align: center;
    margin-top: 30px;
  }
  .loading-page img {
    margin-top: 5vh;
    margin-bottom: 5vh;
  }

  .card-form {
    border: 1px solid #E7E7E7;
    padding: 16px 17px;
    margin: 24px 25px;
    border-radius: 10px;
  }
  .card-form h1 {
    font-size: 18px;
    line-height: 27px;
    text-align: center;
    font-weight: 900;
    color: var(--main-color);
  }
  .card-form p {
    color: #000;
    padding: 0px;
    font-weight: 400;
    margin: 0px;
    font-size: 12.6px;
  }
  .card-form .footer-infos {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 14px;
  }
  .mt-10 {
    margin-top: 10px !important;
  }
  .mt-5 {
    margin-top: 5px !important;
  }
  .mb-5 {
    margin-bottom: 5px !important;
  }
  .card-form .footer-infos p {
    font-size: 13.4px;
    line-height: 15px;
    font-weight: 400;
  }
  .high-text {
    color: var(--main-color);
  }
  .divisor-low {
    height: 2px;
    background: #EDEDED;
    margin: 17px 0px;
  }
  button.btn-cta {
    background: var(--main-color);
    color: #fff;
    display: flex;
    width: 100%;
    display: flex;
    justify-content: center;
    padding: 23px 0px;
    font-size: 18px;
    font-weight: 700;
  }
  


  /* OLD CSS - VVV */
  .btn-error {
    background: rgb(104, 14, 14);
    width: 80%;
    display: flex;
    margin: 10px auto;
    padding: 10px;
    border-radius: 8px;
    color: #fff !important;
    display: flex;
    justify-content: center;
  }
  .btn-container {
    margin: 0px 20px;
    height: 100px;
    display: flex;
  }
  .order-row .status img {
    max-width: 20px;
  }
  .order-row .status {
    color: #25ae88;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .search-box p {
    margin: 0px;
  }
  .search-box.active p {
    color: #a1b9f5;
    font-weight: bold;
  }
  .search-box.active small {
    position: absolute;
    bottom: -15px;
    color: #a1b9f5;
    font-weight: bold;
  }
  .search-list {
    margin-top: 30px;
    display: flex;
    flex-direction: column;
    gap: 18px;
    /* Adicione os estilos necessários aqui */
  }

  .search-box {
    /* Adicione os estilos necessários aqui */
    position: relative;
    padding-left: 35px;
  }
  .search-box:not(:last-child)::after {
    content: '';
    background: #d9d9d9;
    position: absolute;
    left: 13px;
    top: 10px;
    width: 8px;
    height: 50px;
    z-index: 2;
  }
  .search-box.error p {
    color: rgb(157, 43, 43);
  }
  .search-box:not(:last-child).passed::after {
    background: #41c78f;
  }

  .status-indicator {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background-color: #d9d9d9;
    position: absolute;
    left: 8px;
    z-index: 3;
    top: 50%;
    transform: translateY(-50%);
  }

  .status-indicator.passed {
    background-color: #41c78f;
  }
  .status-indicator.active {
    background-color: #a1b9f5;
  }
  .status-indicator.error {
    background: rgb(157, 43, 43);
  }
  .search-title {
    margin: 20px 0px 5px 0px;
  }
  .data-order {
    padding: 0px 20px;
    font-size: 20px;
    margin: 20px 0px 5px 0px;
  }
  .order-customer {
    display: flex;
    align-items: center;
  }
  .order-customer-text {
    display: flex;
    flex-direction: column;
  }
  .order-customer img {
    max-width: 60px;
    max-height: 60px;
  }
  .order-customer p {
    padding: 0px;
    margin: 0px;
  }
  .order-customer p.name {
    font-size: 15px;
    font-weight: 300;
  }
  .order-customer p.email {
    font-weight: 300;
    font-size: 14px;
  }
  .order-status {
    display: flex;
    flex-direction: column;
  }
  .order-row {
    padding: 8px 0px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .order-row p,
  .order-row h4 {
    padding: 0px;
    margin: 0px;
    font-size: 20px;

  }
  .order-row h4 {
    font-weight: 500;
  }
  .order-row p {
    font-weight: 500;
  }
  .modal-main * {
    color: #1a1a1a;
  }
  .modal-main h3 {
    color: #1a1a1a;
    font-size: 24px;
    text-align: center;
  }
  main.order {
    height: 80vh;
  }

  .modal-main {
    background: #fff;
    border-radius: 10px;
    width: 100vw;
    padding-bottom: 20px;

    max-width: 92%;

    -webkit-box-shadow: 0px 0px 11.4px -3px rgba(0, 0, 0, 0.25);
    -moz-box-shadow: 0px 0px 11.4px -3px rgba(0, 0, 0, 0.25);
    box-shadow: 0px 0px 11.4px -3px rgba(0, 0, 0, 0.25);
  }

  @media (max-height: 680px) {
    .modal-main {
      margin-top: 80px;
    }
  }

  .modal-search {
    background: #fff;
    border-radius: 10px;
    width: 100vw;
    height: auto;
    padding-bottom: 20px;

    max-width: 92%;

    -webkit-box-shadow: 0px 0px 11.4px -3px rgba(0, 0, 0, 0.25);
    -moz-box-shadow: 0px 0px 11.4px -3px rgba(0, 0, 0, 0.25);
    box-shadow: 0px 0px 11.4px -3px rgba(0, 0, 0, 0.25);
  }

  .modal-search .img-logo {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }
  .modal-search .title {
    color: #1a1a1a;
    font-size: 24px;
    margin-top: 30px;
  }
  .container-modal {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin: 0px 20px;
    height: 100%;
  }
  .form-search {
    margin-top: 35px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
    height: 70%;
  }
  .form-search .input-group {
    text-align: center;
  }
  .form-search small {
    color: #a1b9f5;
    font-weight: bold;
    margin-top: 20px;
    display: block;
    cursor: pointer;
  }
  input {
    width: 100%;
    border: 1px solid #C0C0C0;
    background: #fff;
    color: #727273;
    outline: none;
    padding: 12px 16px;
    border-radius: 10px;
    font-weight: 300;
  }
  input:focus-within {
    outline: none;
  }
  ::placeholder {
    color: #C0C0C0;
    opacity: 1;
    font-size: 16px;
  }
  .float-modal {
    position: fixed;
    top: 32vh;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 10;
    background: #fff;
    border-radius: 10px;
    width: 90%;
    max-width: 500px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    padding-bottom: 20px;
  }
  .float-modal .close-btn {
    position: absolute;
    right: 10px;
    top: 10px;
    width: 18px;
    height: 18px;
    z-index: 11;
  }
  .float-modal-body {
    padding: 0px 21px;

  }
  .float-modal img {
    max-width: 100%;
    width: 100%;
    height: auto;
    display: block;
    object-fit: cover;
  }
  .float-modal img:not(.close-btn) {
    border-radius: 10px 10px 0 0;
  }
  .float-modal h2 {
    color: #000;
    text-align: center;
    font-size: 22px;
    font-weight: 700;
    margin-top: 18px;
  }
  .float-modal p {
    color: #000;
    font-weight: 700;
    font-size: 13px;
    margin: 0px;
    text-align: center;
    margin-bottom: 5px;
  }
  .float-modal-overlay {
    position: fixed;
    z-index: 9;
    top: 0px;
    left: 0px;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.5);
  }


  @media (max-width: 600px) {
    .logo {
      max-width: 180px;
    }
  }
</style>
