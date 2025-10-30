import axios from 'axios'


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

// Exemplo de uso
searchNearbyCities('São Paulo').then(cities => {
    console.log(cities);
});