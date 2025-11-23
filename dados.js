/**
 * dados.js
 * 
 * Este arquivo armazena os dados iniciais dos jogadores.
 * A ideia é centralizar os dados aqui para que o HTML não precise ser modificado
 * e para facilitar o carregamento e a manipulação das informações pelo JavaScript principal.
 */

const initialPlayersData = [
    {
        rank: 1,
        name: "Jogador Um",
        countryCode: "br",
        clan: "(Exemplo)",
        rating: 2450,
        tier: "S+",
        matchesPlayed: 150,
        wins: 120,
        losses: 30
    },
    {
        rank: 2,
        name: "Jogador Dois",
        countryCode: "hk",
        clan: "(Exemplo)",
        rating: 2300,
        tier: "S",
        matchesPlayed: 180,
        wins: 110,
        losses: 70
    },
    {
        rank: 3,
        name: "Jogador Três",
        countryCode: "fr",
        clan: "(Outro)",
        rating: 2500,
        tier: "S+",
        matchesPlayed: 200,
        wins: 150,
        losses: 50
    },
    {
        name: "Jogador Quatro",
        clan: "-",
        rating: 2100,
        tier: "A",
        matchesPlayed: 190,
        wins: 90,
        losses: 100
    }
];