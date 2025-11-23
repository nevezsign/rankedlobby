document.addEventListener('DOMContentLoaded', function() { // Adiciona um ouvinte de evento que espera o conteúdo do HTML ser totalmente carregado antes de executar o script.
    const tableBody = document.querySelector('.constructors-table tbody'); // Seleciona e armazena o elemento `<tbody>` da tabela de jogadores.
    const notepadForm = document.getElementById('notepad-form'); // Seleciona e armazena o elemento do formulário do bloco de notas.
    const notepadInput = document.getElementById('notepad-input'); // Seleciona e armazena o campo de texto (`textarea`) do bloco de notas.
    const searchInput = document.getElementById('search-input'); // Seleciona e armazena o campo de entrada de texto para a busca de jogadores.
    const themeToggleBtn = document.getElementById('theme-toggle-btn'); // Seleciona e armazena o botão usado para alternar o tema entre claro e escuro.

    // Constantes para os índices das colunas para fácil manutenção
    const COL_INDEX = { // Define um objeto para mapear nomes de colunas aos seus índices numéricos, facilitando a leitura e manutenção do código.
        RANK: 0, // A coluna 'Rank' é a primeira (índice 0).
        PLAYER: 1, // A coluna 'Jogador' é a segunda (índice 1).
        CLAN: 2, // A coluna 'Clan' é a terceira (índice 2).
        RATING: 3, // A coluna 'Rating' é a quarta (índice 3).
        TIER: 4, // A coluna 'Tier' é a quinta (índice 4).
        MATCHES: 5, // A coluna 'Partidas' é a sexta (índice 5).
        WINS: 6, // A coluna 'Vitórias' é a sétima (índice 6).
        LOSSES: 7 // A coluna 'Derrotas' é a oitava (índice 7).
    }; // Fim da definição do objeto COL_INDEX.

    // --- Configurações de Tiers ---
    const tierSettingsForm = document.getElementById('tier-settings-form'); // Seleciona o formulário onde as configurações de tier são editadas.
    const tierSettingsContainer = document.getElementById('tier-settings-container'); // Seleciona o contêiner onde os campos de edição de cada tier são exibidos.
    const addTierBtn = document.getElementById('add-tier-btn'); // Seleciona o botão que permite ao usuário adicionar um novo tier à configuração.
    let tierConfig = []; // Inicializa um array vazio que armazenará a configuração dos tiers (cada tier é um objeto com nome, rating mínimo e cor).
    let matchHistory = []; // Inicializa um array vazio que armazenará o histórico de todas as partidas.

    // Configuração padrão de tiers
    const defaultTiers = [ // Define um array com a configuração de tiers padrão, caso nenhuma seja salva no navegador.
        { name: 'S+', rating: 2400, color: '#FFD700' }, // Tier 'S+' para rating 2400 ou superior.
        { name: 'Gold', rating: 2300, color: '#d78f00' }, // Tier 'Gold' para rating 2300 ou superior.
        { name: 'Silver', rating: 2100, color: '#606060' }, // Tier 'Silver' para rating 2100 ou superior.
        { name: 'Bronze', rating: 1900, color: '#8b702c' }, // Tier 'Bronze' para rating 1900 ou superior.
        { name: 'None', rating: 1700, color: '#fffeaf' }, // Tier 'None' para rating 1700 ou superior.
        { name: 'D', rating: 0, color: '#A9A9A9' } // Tier 'D' para rating 0 ou superior.
    ]; // Fim do array de tiers padrão.

    // --- Lógica de Cálculo de Tier ---

    // Função que retorna o Tier com base no Rating
    function getTierFromRating(rating) { // Declara uma função que determina o tier de um jogador com base em seu rating.
        const numRating = parseInt(rating, 10); // Converte o rating (que pode ser texto) para um número inteiro.
        // Ordena a configuração de tier por rating descendente para garantir a correspondência correta
        const sortedTiers = [...tierConfig].sort((a, b) => b.rating - a.rating); // Cria uma cópia do array de tiers e a ordena do maior para o menor rating.
        for (const tier of sortedTiers) { // Itera sobre cada tier na configuração ordenada.
            if (numRating >= tier.rating) { // Verifica se o rating do jogador é maior ou igual ao rating mínimo do tier.
                return tier; // Se for, retorna o objeto do tier correspondente e para a execução.
            } // Fim do if.
        } // Fim do loop for.
        // Se nenhum tier for encontrado (improvável com uma configuração adequada), retorna o último da lista (o mais baixo).
        return sortedTiers[sortedTiers.length - 1] || { name: 'N/A', color: '#ffffff' }; // Se nenhum tier for encontrado, retorna o último da lista (o mais baixo).
    } // Fim da função getTierFromRating.

    // Função para injetar os estilos das cores dos tiers na página
    function applyTierStyles() { // Declara uma função que cria e aplica estilos CSS dinamicamente para as cores dos tiers.
        let styleSheet = document.getElementById('dynamic-tier-styles'); // Procura por uma folha de estilos já existente com este ID.
        if (!styleSheet) { // Se a folha de estilos não existir...
            styleSheet = document.createElement('style'); // ...cria um novo elemento <style>.
            styleSheet.id = 'dynamic-tier-styles'; // Define o ID para que possa ser encontrado depois.
            document.head.appendChild(styleSheet); // Adiciona o elemento <style> ao <head> do documento.
        } // Fim do if.

        const styles = tierConfig.map(tier => { // Itera sobre a configuração de tiers para criar as regras de CSS.
            const className = `tier-${tier.name.toLowerCase().replace('+', '-plus')}`; // Cria um nome de classe CSS a partir do nome do tier (ex: 'S+' vira 'tier-s-plus') para ser usado no HTML.
            return `.${className} { background-color: ${tier.color}; }`; // Retorna a regra CSS que define a cor de fundo para a classe do tier.
        }).join('\n'); // Junta todas as regras de CSS em uma única string, separadas por quebras de linha.

        styleSheet.innerHTML = styles; // Insere as regras de CSS geradas dentro do elemento <style>.
    } // Fim da função applyTierStyles.

    // Função para percorrer a tabela e atualizar todos os Tiers
    function updateAllTiers() { // Declara uma função que atualiza a exibição dos tiers para todos os jogadores na tabela.
        const rows = tableBody.querySelectorAll('tr'); // Seleciona todas as linhas (<tr>) do corpo da tabela.
        rows.forEach(row => { // Itera sobre cada linha da tabela.
            const ratingCell = row.cells[COL_INDEX.RATING]; // Pega a célula de rating da linha atual.
            const tier = getTierFromRating(ratingCell.textContent); // Chama a função para obter o tier com base no rating da célula.
            const tierCell = row.cells[COL_INDEX.TIER]; // Pega a célula de tier da linha atual.
            const tierClass = `tier-${tier.name.toLowerCase().replace('+', '-plus')}`; // Gera o nome da classe CSS correspondente ao tier.
            tierCell.innerHTML = `<span class="tier-badge ${tierClass}">${tier.name}</span>`; // Atualiza o HTML da célula de tier com um 'badge' colorido.
        }); // Fim do forEach.
    } // Fim da função updateAllTiers.

    // --- Persistência de Dados com localStorage ---

    // Função para salvar o estado atual da tabela no localStorage
    function saveTableState() { // Declara uma função para salvar os dados de todos os jogadores no localStorage do navegador.
        const players = []; // Inicializa um array vazio para armazenar os dados dos jogadores.
        const rows = tableBody.querySelectorAll('tr'); // Seleciona todas as linhas da tabela.
        rows.forEach(row => { // Itera sobre cada linha.
            const playerData = { // Cria um objeto para armazenar os dados do jogador da linha atual.
                name: row.cells[1].querySelector('span').textContent, // Pega o nome do jogador.
                country: row.cells[1].querySelector('img')?.dataset.country || null, // Pega o código do país a partir do atributo 'data-country' da imagem da bandeira, se existir.
                clan: row.cells[2].textContent, // Pega o nome do clan.
                rating: row.cells[3].textContent, // Pega o rating.
                matches: row.cells[5].textContent, // Pega o número de partidas.
                wins: row.cells[6].textContent, // Pega o número de vitórias.
                losses: row.cells[7].textContent, // Pega o número de derrotas.
                bestRank: row.dataset.bestRank || row.cells[0].textContent // Salva a melhor posição alcançada pelo jogador, lendo do atributo 'data-best-rank' da linha.
            }; // Fim do objeto playerData.
            players.push(playerData); // Adiciona o objeto com os dados do jogador ao array 'players'.
        }); // Fim do forEach.
        localStorage.setItem('playerTableState', JSON.stringify(players)); // Converte o array de jogadores para JSON e salva no localStorage.
    } // Fim da função saveTableState.

    // Função para carregar o estado da tabela do localStorage
        function loadTableState() { // Declara uma função para carregar os dados dos jogadores salvos no localStorage.
        const savedState = localStorage.getItem('playerTableState'); // Pega os dados salvos do localStorage.
        let players = []; // Inicializa o array de jogadores.
        
        if (savedState) { // Verifica se existem dados salvos.
                        const players = JSON.parse(savedState); // Converte a string JSON de volta para um array de objetos.
            tableBody.innerHTML = ''; // Limpa o conteúdo atual da tabela para evitar duplicatas.
            players.forEach(player => { // Itera sobre cada jogador carregado.
                const newRow = tableBody.insertRow(); // Cria uma nova linha na tabela.
                newRow.dataset.bestRank = player.bestRank || 'N/A'; // Define o atributo 'data-best-rank' na linha da tabela com a melhor posição salva.
                newRow.innerHTML = `
                    <td>-</td>
                    <td><div class="team-cell">${player.country ? `<img src="https://flagcdn.com/w20/${player.country}.png" alt="${player.country}" data-country="${player.country}">` : ''}<span>${player.name}</span></div></td>
                    <td>${player.clan || '-'}</td>
                    <td>${player.rating}</td>
                    <td>-</td>
                    <td>${player.matches}</td>
                    <td>${player.wins}</td>
                    <td>${player.losses}</td>
                    <td><button class="remove-btn">Remover</button></td>`; // Preenche a linha com os dados do jogador.
            }); // Fim do forEach.
        } // Fim do if.
    } // Fim da função loadTableState.

    // Função para ordenar a tabela e atualizar o ranking
    function sortTable() { // Declara uma função para ordenar a tabela por rating e aplicar uma animação de transição (FLIP).
        // FLIP Animation:
        // 1. (F)irst: Grava as posições iniciais
        const firstPositions = new Map(); // Cria um Map para armazenar a posição inicial de cada linha.
        const rows = Array.from(tableBody.querySelectorAll('tr')); // Pega todas as linhas da tabela e converte para um array.
        rows.forEach(row => { // Itera sobre cada linha para registrar sua posição inicial.
            firstPositions.set(row, row.getBoundingClientRect()); // Armazena a posição e dimensões da linha no Map.
        }); // Fim do forEach.

        // 2. (L)ast: Executa a ordenação e atualiza o DOM
        rows.sort((rowA, rowB) => { // Ordena o array de linhas.
            const ratingA = parseInt(rowA.cells[3].textContent, 10) || 0; // Pega o rating da linha A.
            const ratingB = parseInt(rowB.cells[3].textContent, 10) || 0; // Pega o rating da linha B.
            return ratingB - ratingA; // Compara os ratings para ordenar em ordem decrescente.
        }); // Fim da ordenação.

        // Re-anexa as linhas na nova ordem
        rows.forEach((row, index) => { // Itera sobre as linhas já ordenadas.
            row.cells[0].textContent = index + 1; // Atualiza a célula do ranking com a nova posição.

            // Atualiza a melhor posição (bestRank)
            const currentRank = index + 1; // Pega o ranking atual da linha.
            const bestRank = parseInt(row.dataset.bestRank, 10); // Pega o melhor ranking salvo no atributo 'data-best-rank'.
            if (!bestRank || currentRank < bestRank) { // Se não houver melhor ranking ou o atual for melhor...
                row.dataset.bestRank = currentRank; // ...atualiza o melhor ranking.
            } // Fim do if.
            tableBody.appendChild(row); // Move a linha para o final do corpo da tabela, o que efetivamente reordena o DOM de acordo com a ordenação do array.
        }); // Fim do forEach.

        // 3. (I)nvert: Calcula a diferença e aplica a transformação inversa
        rows.forEach(row => { // Itera novamente sobre as linhas reordenadas.
            const lastPos = row.getBoundingClientRect(); // Pega a nova posição (final) da linha.
            const firstPos = firstPositions.get(row); // Pega a posição original da linha que foi salva.
            const deltaY = firstPos.top - lastPos.top; // Calcula a diferença de posição vertical.

            // Se a linha mudou de posição, aplica a transformação para movê-la de volta para a posição original
            if (deltaY !== 0) { // Se a linha se moveu...
                row.style.transform = `translateY(${deltaY}px)`; // ...aplica uma transformação CSS para movê-la de volta à sua posição original, sem animação.
                row.style.transition = 'transform 0s'; // Garante que a transformação seja instantânea.

                // 4. (P)lay: Remove a transformação para iniciar a animação
                requestAnimationFrame(() => { // Pede ao navegador para executar o código antes da próxima renderização, para garantir que a animação ocorra.
                    row.classList.add('moving'); // Adiciona uma classe que define a transição (animação).
                    row.style.transform = 'translateY(0)'; // Remove a transformação, fazendo a linha animar para sua nova posição.
                }); // Fim do requestAnimationFrame.

                // Limpa a classe de animação após a transição terminar
                row.addEventListener('transitionend', () => { // Adiciona um ouvinte para o evento de fim da transição (animação).
                    row.classList.remove('moving'); // Remove a classe de animação.
                    row.style.transition = ''; // Limpa o estilo de transição.
                }, { once: true }); // O ouvinte será executado apenas uma vez.
            } // Fim do if.
        }); // Fim do forEach.
    } // Fim da função sortTable.

    // --- Lógica do Pódio ---
    function updatePodium() { // Declara uma função para atualizar as informações do pódio (top 3 jogadores).
        const rows = Array.from(tableBody.querySelectorAll('tr')); // Pega todas as linhas da tabela (que já devem estar ordenadas).
        const podiumSpots = { // Mapeia os IDs dos elementos do pódio para as linhas correspondentes da tabela.
            'first-place': rows[0], // O primeiro lugar corresponde à primeira linha.
            'second-place': rows[1], // O segundo lugar corresponde à segunda linha.
            'third-place': rows[2] // O terceiro lugar corresponde à terceira linha.
        }; // Fim do objeto podiumSpots.

        for (const [id, row] of Object.entries(podiumSpots)) { // Itera sobre cada lugar do pódio.
            const spot = document.getElementById(id); // Pega o elemento do pódio (ex: div 'first-place').
            const nameEl = spot.querySelector('.podium-name'); // Pega o elemento para o nome do jogador.
            const ratingEl = spot.querySelector('.podium-rating'); // Pega o elemento para o rating.
            const flagEl = spot.querySelector('.podium-flag'); // Pega o elemento para a bandeira.
            const playerInfoDiv = spot.querySelector('.podium-player-info'); // Pega o contêiner de informações para animar.

            let newName = '-'; // Define um nome padrão.
            let newRating = ''; // Define um rating padrão.
            let newFlagSrc = null; // Define uma fonte de imagem padrão.
            
            if (row) { // Se houver uma linha (ou seja, um jogador) para esta posição do pódio...
                newName = row.cells[1].querySelector('span').textContent; // ...pega o nome do jogador.
                newRating = `${row.cells[3].textContent} Rating`; // ...pega o rating.
                const flagImg = row.cells[1].querySelector('img'); // ...procura pela imagem da bandeira na célula do jogador.
                if (flagImg) newFlagSrc = flagImg.src; // Se a bandeira existir, pega o seu 'src'.
            } // Fim do if.

            // Verifica se os dados mudaram antes de aplicar a animação
            if (nameEl.textContent !== newName) { // Se o nome exibido atualmente for diferente do novo nome...
                // Remove a classe de animação para garantir que ela possa ser re-acionada
                playerInfoDiv.classList.remove('podium-update-animation'); // ...remove a classe de animação para reiniciá-la.

                // Força um "reflow" do navegador, um truque necessário para reiniciar a animação CSS corretamente.
                void playerInfoDiv.offsetWidth; // Truque para forçar o navegador a recalcular o layout, permitindo que a animação reinicie.

                // Adiciona a classe para iniciar a animação
                playerInfoDiv.classList.add('podium-update-animation'); // Adiciona a classe que dispara a animação de fade-in/fade-out.

                // Atualiza o conteúdo
                nameEl.textContent = newName; // Atualiza o nome.
                ratingEl.textContent = newRating; // Atualiza o rating.

                if (newFlagSrc) { // Se houver uma nova bandeira...
                    flagEl.src = newFlagSrc; // ...atualiza a fonte da imagem.
                    flagEl.alt = newName; // ...atualiza o texto alternativo.
                    flagEl.style.display = 'inline-block'; // ...torna a imagem visível.
                } else { // Se não houver bandeira...
                    flagEl.style.display = 'none'; // ...esconde o elemento da imagem.
                } // Fim do if/else da bandeira.
            } // Fim do if da verificação de mudança.
        } // Fim do loop for.
    } // Fim da função updatePodium.

    // Evento para processar as anotações
    notepadForm.addEventListener('submit', function(event) { // Adiciona um ouvinte para o envio do formulário do bloco de notas.
        event.preventDefault(); // Impede que a página recarregue ao enviar o formulário.
        const rawLines = notepadInput.value.trim().split('\n'); // Pega o texto, remove espaços extras e divide em linhas.
        const playerRows = new Map(); // Cria um Map para acesso rápido às linhas dos jogadores pelo nome.
        Array.from(tableBody.querySelectorAll('tr')).forEach(row => { // Itera sobre todas as linhas da tabela para popular o Map.
            const name = row.cells[1].querySelector('span').textContent.trim(); // Pega o nome do jogador da linha.
            playerRows.set(name.toLowerCase(), row); // Armazena a linha no Map, usando o nome em minúsculas como chave.
        }); // Fim do forEach.

        const matchPlayers = []; // Array para guardar os jogadores da partida sendo processada.
        let winner = { name: null, score: -Infinity }; // Objeto para rastrear o vencedor da partida.

        // 1. Primeira passagem: Parsear todos os jogadores da partida e encontrar o vencedor
        rawLines.forEach(line => { // Itera sobre cada linha do texto inserido.
            if (line.trim() === '') return; // Ignora linhas vazias.

            // Regex atualizado para capturar o clan: Nome (Clan) [br] +10
            const match = line.match(/^(.+?)(?:\s*\(([^)]+)\))?(?:\s*\[(\w{2})\])?\s*([+-]?\d+)$/); // Usa uma expressão regular (regex) para extrair nome, clan, país e pontos da linha.
            if (!match) return; // Se a linha não corresponder ao formato, ignora.

            const name = match[1].trim(); // Extrai o nome do jogador.
            const clan = match[2] ? match[2].trim() : null; // Extrai o clan, se houver.
            const countryCode = match[3] ? match[3].toLowerCase() : null; // Extrai o código do país, se houver.
            const value = parseInt(match[4], 10); // Extrai a mudança de rating (pontos).

            matchPlayers.push({ name, clan, countryCode, value }); // Adiciona os dados do jogador ao array da partida.

            if (value > winner.score) { // Verifica se este jogador tem a maior pontuação da partida até agora.
                winner = { name, score: value }; // Se sim, define como o novo vencedor.
            } // Fim do if.
        }); // Fim do forEach da primeira passagem.

        const initialRanks = new Map(); // Cria um Map para guardar o ranking inicial dos jogadores.
        matchPlayers.forEach(({ name }) => { // Itera sobre os jogadores da partida.
            const playerRow = playerRows.get(name.toLowerCase()); // Pega a linha do jogador a partir do Map.
            if (playerRow) { // Se o jogador já existe...
                initialRanks.set(name, parseInt(playerRow.cells[0].textContent, 10)); // ...salva seu ranking atual.
            } else { // Se for um novo jogador...
                initialRanks.set(name, Infinity); // ...define seu ranking inicial como infinito (última posição).
            } // Fim do if/else.
        }); // Fim do forEach.

        // 2. Segunda passagem: Atualizar a tabela com a nova lógica de vitória/derrota
        matchPlayers.forEach(({ name, clan, countryCode, value }) => { // Itera novamente sobre os jogadores da partida para atualizar a tabela.
            const isWinner = name === winner.name; // Verifica se o jogador atual é o vencedor.
            let targetRow = playerRows.get(name.toLowerCase()); // Pega a linha do jogador no Map.

            if (targetRow) { // Se o jogador já existe na tabela...
                const clanCell = targetRow.cells[2]; // Pega a célula do clan.
                const ratingCell = targetRow.cells[3]; // Pega a célula do rating.
                const matchesCell = targetRow.cells[5]; // Pega a célula de partidas.
                const winsCell = targetRow.cells[6]; // Pega a célula de vitórias.
                const lossesCell = targetRow.cells[7]; // Pega a célula de derrotas.

                // Atualiza Rating
                ratingCell.textContent = parseInt(ratingCell.textContent, 10) + value; // Soma (ou subtrai) os pontos ao rating atual.
                // Atualiza Partidas Jogadas
                matchesCell.textContent = parseInt(matchesCell.textContent, 10) + 1; // Incrementa o número de partidas jogadas.

                // Atualiza Vitórias e Derrotas
                if (isWinner) { // Se for o vencedor...
                    winsCell.textContent = parseInt(winsCell.textContent, 10) + 1; // ...incrementa as vitórias.
                } else if (value <= 0) { // Se não for o vencedor e perdeu pontos...
                    lossesCell.textContent = parseInt(lossesCell.textContent, 10) + 1; // ...incrementa as derrotas.
                } // Fim do if/else.

                // Atualiza o clan se for fornecido
                if (clan) { // Se um clan foi informado na partida...
                    clanCell.textContent = clan; // ...atualiza a célula do clan.
                } // Fim do if.

                if (countryCode) { // Se um código de país foi informado...
                    const teamCell = targetRow.cells[1].querySelector('.team-cell'); // ...pega a célula do jogador.
                    let flagImg = teamCell.querySelector('img'); // ...procura pela imagem da bandeira.
                    if (!flagImg) { // Se não houver imagem...
                        flagImg = document.createElement('img'); // ...cria um novo elemento de imagem.
                        teamCell.prepend(flagImg); // ...e o insere no início da célula.
                    } // Fim do if.
                    if (flagImg.dataset.country !== countryCode) { // Se a bandeira for diferente da informada...
                        flagImg.src = `https://flagcdn.com/w20/${countryCode}.png`; // ...atualiza a fonte da imagem.
                        flagImg.alt = countryCode; // ...atualiza o texto alternativo.
                        flagImg.dataset.country = countryCode; // ...atualiza o código do país no dataset.
                    } // Fim do if.
                } // Fim do if.

            } else { // Se for um novo jogador...
                const newRow = tableBody.insertRow(); // ...cria uma nova linha na tabela.
                const flagHtml = countryCode ? `<img src="https://flagcdn.com/w20/${countryCode}.png" alt="${countryCode}" data-country="${countryCode}">` : ''; // ...cria o HTML da bandeira, se houver.
                
                const wins = isWinner ? 1 : 0; // Define vitórias como 1 se for o vencedor, senão 0.
                const losses = !isWinner && value <= 0 ? 1 : 0; // Define derrotas como 1 se não for vencedor e perdeu pontos.

                newRow.innerHTML = `
                    <td>-</td>
                    <td><div class="team-cell">${flagHtml}<span>${name}</span></div></td>
                    <td>${clan || '-'}</td>
                    <td>${value}</td>
                    <td>-</td>
                    <td>1</td>
                    <td>${wins}</td>
                    <td>${losses}</td>
                    <td><button class="remove-btn">Remover</button></td>`; // Preenche a nova linha com os dados do novo jogador.
                
                playerRows.set(name.toLowerCase(), newRow); // Adiciona a nova linha ao Map para referência futura.
            } // Fim do if/else de jogador existente/novo.
        }); // Fim do forEach da segunda passagem.

        // Reordena a tabela para obter as novas posições
        sortTable(); // Chama a função para reordenar a tabela com base nos novos ratings.

        // Adiciona a partida ao histórico como um único evento, agora com a bandeira
        if (matchPlayers.length > 0) { // Se a partida teve jogadores...
            const matchEvent = { // ...cria um objeto para representar o evento da partida.
                players: matchPlayers.map(p => { // Mapeia os jogadores da partida para um formato mais detalhado.
                    const playerRow = playerRows.get(p.name.toLowerCase()); // Pega a linha do jogador.
                    const ratingAfter = parseInt(playerRow.cells[3].textContent, 10); // Pega o rating após a partida.
                    const rankAfter = parseInt(playerRow.cells[0].textContent, 10); // Pega o ranking após a partida.
                    return { playerName: p.name, ratingChange: p.value, country: p.countryCode, ratingAfter, rankAfter }; // Retorna o objeto com dados completos.
                }), // Fim do map.
                timestamp: new Date().toISOString() // Adiciona um timestamp (data e hora no formato ISO) ao evento da partida.
            }; // Fim do objeto matchEvent.
            matchHistory.unshift(matchEvent); // Adiciona o evento da partida no início do array de histórico.
        } // Fim do if.

        updateAllTiers(); // Atualiza a exibição dos tiers.
        updatePodium(); // Atualiza o pódio.
        updateClanTable(); // Atualiza a tabela de clans.
        saveTableState(); // Salva o novo estado da tabela no localStorage.
        saveMatchHistory(); // Salva o novo histórico de partidas no localStorage.
        renderMatchHistory(); // Renderiza o histórico de partidas na interface.
        notepadInput.value = ''; // Limpa o campo de texto do bloco de notas.
    }); // Fim do ouvinte de evento do formulário.

    // Evento para lidar com a remoção de jogadores (usando delegação de evento)
    tableBody.addEventListener('click', function(event) { // Adiciona um ouvinte de clique ao corpo da tabela.
        const target = event.target; // Pega o elemento exato que foi clicado (o alvo do evento).
        const row = target.closest('tr'); // Encontra a linha (<tr>) pai mais próxima do elemento clicado.
        if (!row) return; // Se o clique não foi dentro de uma linha, não faz nada.

        // Se o clique foi no botão de remover
        if (target.classList.contains('remove-btn')) { // Se o elemento clicado foi o botão de remover...
            const playerName = row.cells[1].querySelector('span').textContent; // ...pega o nome do jogador na linha.
            if (confirm(`Tem certeza que deseja remover "${playerName}" da tabela?`)) { // ...pede confirmação ao usuário.
                row.remove(); // Se confirmado, remove a linha da tabela do DOM.
                sortTable();      // Reordena a tabela e atualiza os rankings.
                updatePodium();   // Atualiza o pódio.
                updateClanTable(); // Atualiza a tabela de clans.
                saveTableState(); // Salva o novo estado da tabela.
            } // Fim do confirm.
        } else { // Se o clique foi em qualquer outro lugar da linha...
            // Se o clique foi em qualquer outro lugar da linha, abre o perfil
            showProfileModal(row); // ...chama a função para mostrar o modal de perfil do jogador.
        } // Fim do if/else.
    }); // Fim do ouvinte de clique na tabela.

    // --- Evento para o campo de busca ---
    searchInput.addEventListener('input', function() { // Adiciona um ouvinte ao campo de busca que dispara a cada caractere digitado.
        const searchTerm = searchInput.value.toLowerCase(); // Pega o valor da busca e converte para minúsculas para uma busca case-insensitive.
        const rows = tableBody.querySelectorAll('tr'); // Seleciona todas as linhas da tabela.

        rows.forEach(row => { // Itera sobre cada linha.
            const playerName = row.cells[1].querySelector('span').textContent.toLowerCase(); // Pega o nome do jogador e converte para minúsculas.
            // Verifica se o nome do jogador inclui o termo de busca
            if (playerName.includes(searchTerm)) { // Se o nome do jogador contiver o termo buscado...
                row.style.display = ''; // ...mostra a linha.
            } else { // Caso contrário...
                row.style.display = 'none'; // ...esconde a linha.
            } // Fim do if/else.
        }); // Fim do forEach.
    }); // Fim do ouvinte de input da busca.

    // --- Lógica do Modo Claro / Escuro ---
    themeToggleBtn.addEventListener('click', () => { // Adiciona um ouvinte de clique ao botão de tema.
        document.body.classList.toggle('light-mode'); // Adiciona ou remove a classe 'light-mode' do body, alternando o tema.

        // Salva a preferência no localStorage
        if (document.body.classList.contains('light-mode')) { // Se o tema claro está ativo...
            localStorage.setItem('theme', 'light'); // ...salva a preferência 'light' no localStorage.
            themeToggleBtn.textContent = '☀️'; // ...muda o ícone do botão para o sol.
        } else { // Se o tema escuro está ativo...
            localStorage.setItem('theme', 'dark'); // ...salva a preferência 'dark' no localStorage.
            themeToggleBtn.textContent = '🌙'; // ...muda o ícone do botão para a lua.
        } // Fim do if/else.
    }); // Fim do ouvinte de clique do botão de tema.

    // Função para carregar o tema salvo
    function loadTheme() { // Declara uma função para carregar a preferência de tema do usuário.
        const savedTheme = localStorage.getItem('theme'); // Pega o tema salvo no localStorage.
        // Se não houver tema salvo, o padrão é escuro, então não fazemos nada.
        if (savedTheme === 'light') { // Se o tema salvo for 'light'...
            document.body.classList.add('light-mode'); // ...adiciona a classe 'light-mode' ao body.
            themeToggleBtn.textContent = '☀️'; // ...define o ícone do botão como sol.
        } else { // Para o tema escuro (padrão ou salvo)...
            // Garante que o estado inicial do botão esteja correto para o tema escuro.
            themeToggleBtn.textContent = '🌙'; // ...define o ícone do botão como lua.
        } // Fim do if/else.
    } // Fim da função loadTheme.

    // --- Lógica do Histórico de Partidas ---

    function saveMatchHistory() { // Declara uma função para salvar o histórico de partidas.
        // Limita o histórico para as últimas 50 partidas para não sobrecarregar o localStorage
        const limitedHistory = matchHistory.slice(0, 50); // Pega apenas os 50 eventos mais recentes do histórico.
        localStorage.setItem('matchHistory', JSON.stringify(limitedHistory)); // Converte para JSON e salva no localStorage.
    } // Fim da função saveMatchHistory.

    function loadMatchHistory() { // Declara uma função para carregar o histórico de partidas.
        const savedHistory = localStorage.getItem('matchHistory'); // Pega o histórico salvo do localStorage.
        matchHistory = savedHistory ? JSON.parse(savedHistory) : []; // Se houver histórico salvo, converte de JSON; senão, inicializa como array vazio.
        renderMatchHistory(); // Chama a função para exibir o histórico na tela.
    } // Fim da função loadMatchHistory.

    function renderMatchHistory() { // Declara uma função para renderizar (desenhar) o histórico de partidas na interface.
        const container = document.getElementById('match-history-container'); // Pega o elemento contêiner do histórico.
        container.innerHTML = ''; // Limpa o conteúdo atual para evitar duplicatas.

        if (matchHistory.length === 0) { // Se não houver partidas no histórico...
            container.innerHTML = '<p style="text-align: center; opacity: 0.7;">Nenhuma partida registrada ainda.</p>'; // ...exibe uma mensagem.
            return; // Encerra a função.
        } // Fim do if.

        const fragment = document.createDocumentFragment(); // Cria um DocumentFragment para melhorar a performance ao adicionar múltiplos elementos.
        matchHistory.forEach(matchEvent => { // Itera sobre cada evento de partida no histórico para criar seu elemento HTML.
            const matchDiv = document.createElement('div'); // Cria uma div para a partida.
            matchDiv.className = 'match-history-item'; // Define a classe da div.

            // Formata a data para um formato legível (ex: 22/11/2025 01:23)
            const matchDate = new Date(matchEvent.timestamp); // Cria um objeto Date a partir do timestamp da partida.
            const formattedDate = matchDate.toLocaleString('pt-BR', { // Formata a data para o padrão brasileiro.
                day: '2-digit', month: '2-digit', year: 'numeric', // Formato da data.
                hour: '2-digit', minute: '2-digit' // Formato da hora.
            }); // Fim da formatação.

            const dateHtml = `<small class="match-history-date">${formattedDate}</small>`; // Cria o HTML para exibir a data.
            const deleteBtnHtml = `<button class="delete-match-btn" data-timestamp="${matchEvent.timestamp}" title="Deletar esta partida">&times;</button>`; // Cria o HTML para o botão de deletar, armazenando o timestamp no atributo 'data-timestamp'.

            // Ordena os jogadores pela pontuação da partida (do maior para o menor)
            const sortedPlayers = [...matchEvent.players].sort((a, b) => b.ratingChange - a.ratingChange); // Ordena os jogadores da partida pela pontuação que ganharam/perderam.

            const playerEntries = sortedPlayers.map((player, index) => { // Itera sobre os jogadores ordenados para criar o HTML de cada um.
                const isPositive = player.ratingChange >= 0; // Verifica se a mudança de rating foi positiva.
                const flagHtml = player.country ? `<img src="https://flagcdn.com/w20/${player.country}.png" alt="${player.country}" class="match-history-flag">` : '<span class="match-history-flag-placeholder"></span>'; // Cria o HTML da bandeira ou um espaço reservado.

                return `
                    <div class="match-history-player">
                        <span class="match-history-position">${index + 1}º</span>
                        ${flagHtml}
                        <span class="player-name">${player.playerName}</span>
                        <span class="rating-change ${isPositive ? 'positive' : 'negative'}">${isPositive ? '+' : ''}${player.ratingChange}</span>
                    </div>`; // Retorna o HTML completo para a entrada do jogador.
            }).join(''); // Junta o HTML de todos os jogadores em uma única string.

            matchDiv.innerHTML = deleteBtnHtml + dateHtml + playerEntries; // Monta o HTML completo do item de histórico.
            fragment.appendChild(matchDiv); // Adiciona a div da partida ao DocumentFragment.
        }); // Fim do forEach.
        container.appendChild(fragment); // Adiciona o fragmento (com todos os itens de histórico) ao DOM de uma só vez.
    } // Fim da função renderMatchHistory.

    // --- Lógica de Configuração de Tiers ---

    function loadTierConfig() { // Declara uma função para carregar as configurações de tier.
        const savedTiers = localStorage.getItem('tierConfig'); // Pega as configurações salvas do localStorage.
        tierConfig = savedTiers ? JSON.parse(savedTiers) : defaultTiers; // Se houver, converte de JSON; senão, usa a configuração padrão.
        populateTierSettingsForm(); // Preenche o formulário de configurações com os dados carregados.
        applyTierStyles(); // Aplica os estilos CSS com base nos tiers carregados.
    } // Fim da função loadTierConfig.

    function saveTierConfig() { // Declara uma função para salvar as configurações de tier.
        localStorage.setItem('tierConfig', JSON.stringify(tierConfig)); // Converte o array de configuração para JSON e salva no localStorage.
    } // Fim da função saveTierConfig.

    function populateTierSettingsForm() { // Declara uma função para preencher o formulário de edição de tiers.
        tierSettingsContainer.innerHTML = ''; // Limpa o conteúdo atual do formulário.
        // Ordena por rating para exibir de forma consistente
        const sortedTiers = [...tierConfig].sort((a, b) => b.rating - a.rating); // Ordena os tiers por rating para exibição.

        const fragment = document.createDocumentFragment(); // Cria um fragmento para otimizar a inserção no DOM.

        sortedTiers.forEach(tier => { // Itera sobre os tiers ordenados.
            // Encontra o índice original no array não ordenado para garantir a remoção correta
            const originalIndex = tierConfig.findIndex(t => t.name === tier.name && t.rating === tier.rating); // Encontra o índice do tier no array original (não ordenado) para usar como referência.
            const settingDiv = document.createElement('div'); // Cria uma div para os campos de um tier.
            settingDiv.setAttribute('draggable', 'true'); // Torna a div arrastável.
            settingDiv.className = 'tier-setting'; // Define a classe da div.
            settingDiv.dataset.index = originalIndex; // Armazena o índice original para uso no drag-and-drop e remoção.
            settingDiv.innerHTML = `
                <input type="text" value="${tier.name}" placeholder="Nome do Tier" class="tier-name-input">
                <input type="number" value="${tier.rating}" placeholder="Rating Mínimo" class="tier-rating-input">
                <input type="color" value="${tier.color}" class="tier-color-input">
                <button type="button" class="remove-tier-btn" data-index="${originalIndex}" title="Remover Tier" draggable="false">&times;</button>
            `; // Preenche a div com os campos de input (nome, rating, cor) e o botão de remover.
            fragment.appendChild(settingDiv); // Adiciona a div ao fragmento.
        }); // Fim do forEach.
        tierSettingsContainer.appendChild(fragment); // Adiciona o fragmento ao contêiner do formulário.
    } // Fim da função populateTierSettingsForm.

    tierSettingsForm.addEventListener('submit', function(event) { // Adiciona um ouvinte para o envio do formulário de configurações de tier.
        event.preventDefault(); // Impede o recarregamento da página.
        const nameInputs = tierSettingsContainer.querySelectorAll('.tier-name-input'); // Pega todos os inputs de nome.
        const ratingInputs = tierSettingsContainer.querySelectorAll('.tier-rating-input'); // Pega todos os inputs de rating.
        const colorInputs = tierSettingsContainer.querySelectorAll('.tier-color-input'); // Pega todos os inputs de cor.

        const newTierConfig = []; // Cria um novo array para a configuração atualizada.
        nameInputs.forEach((input, index) => { // Itera sobre os inputs de nome.
            newTierConfig.push({ // Adiciona um objeto de tier ao novo array.
                name: input.value, // Pega o valor do nome.
                rating: parseInt(ratingInputs[index].value, 10), // Pega o valor do rating.
                color: colorInputs[index].value // Pega o valor da cor.
            }); // Fim do push.
        }); // Fim do forEach.

        tierConfig = newTierConfig; // Substitui a configuração antiga pela nova.
        saveTierConfig(); // Salva a nova configuração no localStorage.
        applyTierStyles(); // Aplica os novos estilos CSS.
        updateAllTiers(); // Atualiza a exibição dos tiers na tabela principal.
        // A ordenação da tabela principal não é necessária aqui, apenas a atualização dos tiers.

        alert('Configurações de tiers salvas com sucesso!'); // Exibe uma mensagem de sucesso.
    }); // Fim do ouvinte de submit.

    // Evento para adicionar um novo tier
    addTierBtn.addEventListener('click', function() { // Adiciona um ouvinte de clique ao botão de adicionar tier.
        // Adiciona um novo tier genérico ao final da configuração
        tierConfig.push({ name: 'Novo Tier', rating: 0, color: '#cccccc' }); // Adiciona um objeto de tier padrão ao array de configuração.
        // Atualiza o formulário para mostrar o novo tier
        populateTierSettingsForm(); // Redesenha o formulário para incluir o novo tier.
    }); // Fim do ouvinte de clique.

    // Evento para remover um tier (usando delegação de evento)
    tierSettingsContainer.addEventListener('click', function(event) { // Adiciona um ouvinte de clique ao contêiner dos tiers.
        if (event.target.classList.contains('remove-tier-btn')) { // Se o elemento clicado foi um botão de remover...
            const indexToRemove = parseInt(event.target.getAttribute('data-index'), 10); // ...pega o índice do tier a ser removido.
            
            if (!isNaN(indexToRemove) && indexToRemove >= 0 && indexToRemove < tierConfig.length) { // Verifica se o índice é um número válido e está dentro dos limites do array.
                // Remove o tier do array de configuração
                tierConfig.splice(indexToRemove, 1); // Remove o tier do array de configuração.
                // Atualiza o formulário para refletir a remoção
                populateTierSettingsForm(); // Redesenha o formulário para refletir a remoção.
            } // Fim do if de validação.
        } // Fim do if do botão.
    }); // Fim do ouvinte de clique.

    // --- Lógica de Arrastar e Soltar (Drag and Drop) para Tiers ---
    let draggedItem = null; // Variável para armazenar o item que está sendo arrastado.

    tierSettingsContainer.addEventListener('dragstart', function(event) { // Evento disparado quando o usuário começa a arrastar um item.
        // Inicia quando o usuário começa a arrastar um item
        if (event.target.classList.contains('tier-setting')) { // Verifica se o item arrastado é uma configuração de tier.
            draggedItem = event.target; // Armazena o elemento que está sendo arrastado.
            // Adiciona um timeout para que o navegador possa criar a imagem "fantasma" do elemento antes de aplicarmos a classe de estilo.
            setTimeout(() => { // Usa um timeout para aplicar a classe 'dragging' após o navegador criar a imagem "fantasma".
                draggedItem.classList.add('dragging'); // Adiciona uma classe para estilizar o item original (ex: torná-lo semitransparente).
            }, 0); // O timeout de 0ms agenda a execução para o próximo ciclo de eventos.
        } // Fim do if.
    }); // Fim do ouvinte 'dragstart'.

    tierSettingsContainer.addEventListener('dragend', function(event) { // Evento disparado quando o usuário solta o item (termina de arrastar).
        // Finaliza quando o usuário solta o item
        if (draggedItem) { // Se um item estava sendo arrastado...
            draggedItem.classList.remove('dragging'); // ...remove a classe 'dragging'.
            draggedItem = null; // ...limpa a variável do item arrastado.
            // Remove a classe de destaque de todos os elementos
            tierSettingsContainer.querySelectorAll('.tier-setting').forEach(el => el.classList.remove('drag-over')); // Remove o destaque de todos os outros itens.
        } // Fim do if.
    }); // Fim do ouvinte 'dragend'.

    tierSettingsContainer.addEventListener('dragover', function(event) { // Evento disparado continuamente enquanto um item é arrastado sobre uma área válida.
        event.preventDefault(); // Previne o comportamento padrão do navegador, o que é essencial para permitir o evento 'drop'.
        const target = event.target.closest('.tier-setting'); // Encontra o item de tier que está sob o cursor.
        if (target && target !== draggedItem) { // Se encontrou um alvo e não é o próprio item sendo arrastado...
            // Remove a classe de destaque de todos para garantir que apenas um tenha
            tierSettingsContainer.querySelectorAll('.tier-setting').forEach(el => el.classList.remove('drag-over')); // ...remove o destaque de outros itens.
            target.classList.add('drag-over'); // ...adiciona uma classe de destaque ao alvo atual.
        } // Fim do if.
    }); // Fim do ouvinte 'dragover'.

    tierSettingsContainer.addEventListener('dragleave', function(event) { // Evento disparado quando o item arrastado sai de cima de um alvo.
        // Remove o highlight quando o mouse sai da área do elemento
        const target = event.target.closest('.tier-setting'); // Encontra o item de tier que o cursor acabou de deixar.
        if (target) { // Se encontrou...
            target.classList.remove('drag-over'); // ...remove a classe de destaque.
        } // Fim do if.
    }); // Fim do ouvinte 'dragleave'.

    tierSettingsContainer.addEventListener('drop', function(event) { // Evento disparado quando o item é solto sobre um alvo válido.
        event.preventDefault(); // Previne o comportamento padrão (ex: abrir um link).
        const dropTarget = event.target.closest('.tier-setting'); // Encontra o alvo onde o item foi solto.
        if (dropTarget && draggedItem && dropTarget !== draggedItem) { // Verifica se o alvo é válido.
            const fromIndex = parseInt(draggedItem.dataset.index, 10); // Pega o índice original do item arrastado.
            const toIndex = parseInt(dropTarget.dataset.index, 10); // Pega o índice do item alvo.

            // Reordena o array de configuração
            const movedItem = tierConfig.splice(fromIndex, 1)[0]; // Remove o item da sua posição original no array.
            tierConfig.splice(toIndex > fromIndex ? toIndex - 1 : toIndex, 0, movedItem); // Insere o item na nova posição. A lógica `toIndex > fromIndex ? toIndex - 1 : toIndex` ajusta o índice de destino corretamente.

            // Salva e redesenha o formulário para refletir a nova ordem e atualizar os índices
            populateTierSettingsForm(); // Redesenha o formulário para refletir a nova ordem e atualizar os índices de todos os itens.
        } // Fim do if.
        tierSettingsContainer.querySelectorAll('.tier-setting').forEach(el => el.classList.remove('drag-over')); // Remove o destaque de todos os itens.
    }); // Fim do ouvinte 'drop'.

    // --- Execução Inicial ---
    // Função principal que é chamada quando a página carrega
        function initializeApp() { // Função que inicializa a aplicação.
        loadTheme();      // Carrega a preferência de tema do usuário.
        loadTierConfig(); // Carrega as configurações de tier.
        loadMatchHistory(); // Carrega o histórico de partidas.
        loadTableState(); // Carrega os dados dos jogadores.
        updateAllTiers(); // Atualiza os tiers de todos os jogadores na tabela.
        sortTable();      // Ordena a tabela para definir o ranking inicial.
        updatePodium();   // Atualiza o pódio com os 3 melhores jogadores.
        updateClanTable(); // Atualiza a tabela de clans.
    } // Fim da função initializeApp.

    // --- Lógica de Limpeza do Histórico ---
    const clearHistoryBtn = document.getElementById('clear-history-btn'); // Seleciona o botão de limpar histórico.
    clearHistoryBtn.addEventListener('click', () => { // Adiciona um ouvinte de clique.
        // Pede confirmação para evitar limpeza acidental
        if (confirm('Tem certeza que deseja limpar TODO o histórico de partidas? Esta ação não pode ser desfeita.')) { // Pede confirmação.
            matchHistory = []; // Esvazia o array de histórico.
            saveMatchHistory(); // Salva o histórico vazio no localStorage.
            renderMatchHistory(); // Redesenha a seção de histórico (que agora mostrará a mensagem de vazio).
            alert('Histórico de partidas limpo com sucesso.'); // Informa o usuário.
        } // Fim do confirm.
    }); // Fim do ouvinte de clique.

    // Evento para deletar uma partida específica
    document.getElementById('match-history-container').addEventListener('click', (event) => { // Adiciona um ouvinte de clique ao contêiner do histórico.
        if (event.target.classList.contains('delete-match-btn')) { // Se o clique foi em um botão de deletar partida...
            const timestampToDelete = event.target.dataset.timestamp; // ...pega o timestamp da partida a ser deletada.
            
            if (confirm('Tem certeza que deseja deletar esta partida do histórico?')) { // Pede confirmação.
                // Encontra o índice da partida a ser removida no array de histórico.
                const matchIndex = matchHistory.findIndex(match => match.timestamp === timestampToDelete); // Encontra o índice da partida no array.
                if (matchIndex > -1) { // Se a partida foi encontrada...
                    matchHistory.splice(matchIndex, 1); // ...remove-a do array.
                    saveMatchHistory(); // ...salva o histórico atualizado.
                    renderMatchHistory(); // ...redesenha a lista de histórico.
                } // Fim do if.
            } // Fim do confirm.
        } // Fim do if do botão.
    }); // Fim do ouvinte de clique.

    // --- Lógica do Modal de Perfil ---
    const profileModal = document.getElementById('profile-modal'); // Seleciona o elemento do modal de perfil do jogador.
    const modalCloseBtn = document.getElementById('modal-close-btn'); // Seleciona o botão de fechar do modal.
    let playerChartInstance = null; // Variável para guardar a instância do gráfico Chart.js, para que possa ser destruída depois.

    function showProfileModal(playerRow) { // Função para exibir o modal de perfil de um jogador.
        // Extrai os dados da linha da tabela
        const currentPlayerName = playerRow.cells[1].querySelector('span').textContent; // Pega o nome do jogador.
        const clan = playerRow.cells[2].textContent; // Pega o clan.
        const flagImg = playerRow.cells[1].querySelector('img'); // Pega a imagem da bandeira.
        const rating = playerRow.cells[3].textContent; // Pega o rating.
        const tier = playerRow.cells[4].textContent; // Pega o nome do tier.
        const matches = parseInt(playerRow.cells[5].textContent, 10); // Pega o número de partidas.
        const wins = parseInt(playerRow.cells[6].textContent, 10); // Pega o número de vitórias.
        const currentRank = playerRow.cells[0].textContent; // Pega o ranking atual.

        // Calcula o Win Rate
        const winRate = matches > 0 ? ((wins / matches) * 100).toFixed(1) : 0; // Calcula a taxa de vitórias em porcentagem.

        // Preenche os dados básicos no modal
        document.getElementById('profile-name').textContent = currentPlayerName; // Preenche o nome do jogador no modal.
        document.getElementById('profile-clan').textContent = (clan && clan !== '-') ? clan : ''; // Preenche o clan, se houver.
        document.getElementById('profile-rating').textContent = rating; // Preenche o rating.
        document.getElementById('profile-tier').innerHTML = playerRow.cells[4].innerHTML; // Reutiliza o HTML do 'badge' do tier.
        document.getElementById('profile-winrate').textContent = `${winRate}%`; // Preenche a taxa de vitórias.
        document.getElementById('profile-current-rank').textContent = `#${currentRank}`; // Preenche o ranking atual.
        document.getElementById('profile-best-rank').textContent = `#${playerRow.dataset.bestRank || currentRank}`; // Preenche o melhor ranking.
        
        const profileFlag = document.getElementById('profile-flag'); // Seleciona o elemento da bandeira no modal.
        if (flagImg) { // Se o jogador tiver uma bandeira...
            profileFlag.src = flagImg.src; // ...define a fonte da imagem.
            profileFlag.style.display = 'block'; // ...torna-a visível.
        } else { // Caso contrário...
            profileFlag.style.display = 'none'; // ...esconde o elemento da imagem.
        } // Fim do if/else.

        // Filtra e renderiza o histórico de partidas do jogador
        const playerMatchHistory = matchHistory.filter(match => // Filtra o histórico geral de partidas.
            match.players.some(p => p.playerName.toLowerCase() === currentPlayerName.toLowerCase()) // Mantém apenas as partidas em que o jogador participou.
        ); // Fim do filter.

        let maxScore = -Infinity; // Variável para rastrear a maior pontuação em uma única partida.
        let minScore = Infinity; // Variável para rastrear a menor pontuação.

        const historyContainer = document.getElementById('profile-match-history-container'); // Seleciona o contêiner do histórico no modal.
        historyContainer.innerHTML = ''; // Limpa o conteúdo anterior.

        if (playerMatchHistory.length === 0) { // Se o jogador não tem histórico...
            historyContainer.innerHTML = '<p style="opacity: 0.7;">Nenhuma partida registrada para este jogador.</p>'; // ...exibe uma mensagem.
        } else { // Se tem histórico...
            const fragment = document.createDocumentFragment(); // ...cria um fragmento para performance.
            playerMatchHistory.forEach(matchEvent => { // ...itera sobre cada partida do jogador.
                const playerInMatch = matchEvent.players.find(p => p.playerName.toLowerCase() === currentPlayerName.toLowerCase()); // Encontra os dados específicos do jogador nesta partida.
                if (!playerInMatch) return; // Verificação de segurança, embora improvável de acontecer.

                // Atualiza maior e menor pontuação
                if (playerInMatch.ratingChange > maxScore) maxScore = playerInMatch.ratingChange; // Atualiza a pontuação máxima se necessário.
                if (playerInMatch.ratingChange < minScore) minScore = playerInMatch.ratingChange; // Atualiza a pontuação mínima se necessário.

                // Encontra a posição do jogador na partida, ordenando os participantes pela pontuação.
                const sortedPlayers = [...matchEvent.players].sort((a, b) => b.ratingChange - a.ratingChange); // Ordena os jogadores da partida pela pontuação.
                const playerPositionInMatch = sortedPlayers.findIndex(p => p.playerName.toLowerCase() === currentPlayerName.toLowerCase()) + 1; // Encontra a posição do jogador na partida.

                const matchDiv = document.createElement('div'); // Cria uma div para o item de histórico.
                matchDiv.className = 'match-history-item'; // Define a classe.
                
                const matchDate = new Date(matchEvent.timestamp).toLocaleDateString('pt-BR'); // Formata a data da partida.
                const isPositive = playerInMatch.ratingChange >= 0; // Verifica se a pontuação foi positiva.

                const positionText = playerPositionInMatch > 0 ? ` ficou em ${playerPositionInMatch}º` : ''; // Cria o texto da posição.

                matchDiv.innerHTML = `
                    <small class="match-history-date">${matchDate}</small>
                    <span>
                        Partida com ${matchEvent.players.length} jogadores (você${positionText})
                    </span>
                    <span class="rating-change ${isPositive ? 'positive' : 'negative'}">
                        ${isPositive ? '+' : ''}${playerInMatch.ratingChange} Rating
                    </span>
                `; // Preenche o HTML do item de histórico.
                fragment.appendChild(matchDiv); // Adiciona ao fragmento.
            }); // Fim do forEach.
            historyContainer.appendChild(fragment); // Adiciona o histórico ao contêiner no modal.

            // Exibe a maior e menor pontuação
            document.getElementById('profile-max-score').textContent = maxScore > -Infinity ? `+${maxScore}` : 'N/A'; // Exibe a maior pontuação.
            document.getElementById('profile-min-score').textContent = minScore < Infinity ? minScore : 'N/A'; // Exibe a menor pontuação.
        } // Fim do if/else do histórico.

        // Lógica para encontrar, exibir e obter os dados do rival para o gráfico
        const rival = findAndDisplayRival(currentPlayerName, parseInt(rating, 10), clan);

        // --- Lógica para criar o gráfico de trajetória (Jogador vs Rival) ---
        const chartLabels = []; // Array para os rótulos (datas) do eixo X do gráfico.
        const chartData = []; // Array para os dados (posições) do eixo Y do gráfico.

        // Itera sobre o histórico de trás para frente para montar o gráfico na ordem cronológica
        [...playerMatchHistory].reverse().forEach(match => { // Inverte uma cópia do histórico do jogador para que a ordem seja cronológica (do mais antigo para o mais novo).
            const playerInMatch = match.players.find(p => p.playerName.toLowerCase() === currentPlayerName.toLowerCase()); // Encontra os dados do jogador na partida.
            if (playerInMatch) { // Se encontrou...
                chartLabels.push(new Date(match.timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })); // Adiciona a data formatada aos rótulos.
                chartData.push(playerInMatch.rankAfter); // Adiciona a posição do jogador após a partida aos dados do gráfico.
            } // Fim do if.
        }); // Fim do forEach.

        // Coleta os dados do gráfico para o rival, se ele existir
        const rivalChartData = [];
        if (rival) {
            const rivalMatchHistory = matchHistory.filter(match =>
                match.players.some(p => p.playerName.toLowerCase() === rival.name.toLowerCase())
            );

            // Itera sobre o histórico do rival para preencher seus dados no gráfico
            [...rivalMatchHistory].reverse().forEach(match => {
                const rivalInMatch = match.players.find(p => p.playerName.toLowerCase() === rival.name.toLowerCase());
                if (rivalInMatch) {
                    // Adiciona a data aos rótulos se ainda não estiver lá (para alinhar os gráficos)
                    const matchDateLabel = new Date(match.timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
                    if (!chartLabels.includes(matchDateLabel)) chartLabels.push(matchDateLabel);
                    rivalChartData.push({ x: matchDateLabel, y: rivalInMatch.rankAfter });
                }
            });
        }
        const ctx = document.getElementById('player-rating-chart').getContext('2d'); // Pega o contexto 2D do canvas do gráfico.

        // Se já existe um gráfico, destrói antes de criar um novo
        if (playerChartInstance) { // Se uma instância do gráfico já existe...
            playerChartInstance.destroy(); // ...destrói-a para evitar conflitos e vazamentos de memória.
        } // Fim do if.

        playerChartInstance = new Chart(ctx, { // Cria uma nova instância do gráfico usando a biblioteca Chart.js.
            type: 'line', // Define o tipo do gráfico como 'linha'.
            data: {
                labels: [...new Set(chartLabels)].sort((a, b) => new Date(a.split('/').reverse().join('-')) - new Date(b.split('/').reverse().join('-'))), // Garante rótulos únicos e ordenados cronologicamente.
                datasets: [
                {
                    label: `Posição - ${currentPlayerName}`, // Rótulo do conjunto de dados do jogador.
                    data: chartData, // Os dados (posições) a serem exibidos.
                    borderColor: 'rgba(225, 6, 0, 1)', // Cor da linha (Vermelho F1).
                    backgroundColor: 'rgba(225, 6, 0, 0.2)', // Cor da área sob a linha.
                    tension: 0.1, // Deixa a linha levemente curvada.
                    fill: true, // Preenche a área sob a linha.
                },
                // Adiciona o dataset do rival apenas se ele existir
                ...(rival ? [{
                    label: `Posição - ${rival.name}`,
                    data: rivalChartData,
                    borderColor: 'rgba(54, 162, 235, 1)', // Azul
                    backgroundColor: 'rgba(54, 162, 235, 0.2)',
                    tension: 0.1,
                    fill: true,
                }] : [])
              ]
            },
            options: { // Define as opções de configuração do gráfico.
                responsive: true, // Torna o gráfico responsivo ao tamanho do contêiner.
                plugins: { // Configurações dos plugins.
                    legend: { // Configurações da legenda.
                        display: true, // Mostra a legenda para diferenciar os jogadores.
                        position: 'top',
                        labels: {
                            color: getComputedStyle(document.body).getPropertyValue('--text-color') // Usa a cor do texto do tema atual para a legenda.
                        }
                    } // Fim da legenda.
                }, // Fim dos plugins.
                scales: { // Configurações dos eixos.
                    y: { // Configurações do eixo Y (vertical).
                        beginAtZero: false, // Não força o eixo a começar em zero.
                        reverse: true, // Inverte o eixo Y para que a posição #1 fique no topo.
                        ticks: { 
                            stepSize: 1, // Garante que as marcações do eixo Y sejam em números inteiros.
                            color: getComputedStyle(document.body).getPropertyValue('--text-color') // Usa a cor do texto do tema atual para os ticks.
                        }
                    }, // Fim do eixo Y.
                    x: { ticks: { color: getComputedStyle(document.body).getPropertyValue('--text-color') } } // Configura a cor dos ticks do eixo X.
                } // Fim das escalas.
            } // Fim das opções.
        }); // Fim da criação do gráfico.

        // Exibe o modal
        profileModal.classList.add('visible'); // Adiciona a classe 'visible' para exibir o modal.
    } // Fim da função showProfileModal.

    function findAndDisplayRival(currentPlayerName, currentPlayerRating, currentPlayerClan) { // Função para encontrar e exibir o rival mais próximo de um jogador.
        const rivalContainer = document.getElementById('rival-card-container'); // Seleciona o contêiner onde o card do rival será exibido.
        let rival = null; // Variável para armazenar os dados do rival encontrado.
        let minRatingDiff = Infinity; // Variável para rastrear a menor diferença de rating encontrada.

        const allPlayers = Array.from(tableBody.querySelectorAll('tr')); // Pega todos os jogadores da tabela.

        if (allPlayers.length < 2) { // Se houver menos de 2 jogadores na tabela...
            rivalContainer.innerHTML = '<p style="opacity: 0.7;">Não há outros jogadores para definir um rival.</p>'; // ...exibe uma mensagem.
            return null; // Encerra a função, retornando null.
        } // Fim do if.

        allPlayers.forEach(row => { // Itera sobre todos os jogadores.
            const name = row.cells[1].querySelector('span').textContent; // Pega o nome do jogador da linha.
            const clan = row.cells[2].textContent; // Pega o clan do jogador da linha.

            // Pula o próprio jogador
            if (name.toLowerCase() === currentPlayerName.toLowerCase()) { // Se for o próprio jogador...
                return; // ...pula para a próxima iteração.
            } // Fim do if.
            // Pula membros do mesmo clan, se o jogador tiver um clan
            if (currentPlayerClan && currentPlayerClan !== '-' && currentPlayerClan === clan) { // Se o jogador atual tem um clan e este jogador é do mesmo clan...
                return; // ...pula para a próxima iteração.
            } // Fim do if.

            const rating = parseInt(row.cells[3].textContent, 10); // Pega o rating do jogador sendo analisado.
            const diff = Math.abs(currentPlayerRating - rating); // Calcula a diferença absoluta de rating.

            if (diff < minRatingDiff) { // Se a diferença for menor que a menor diferença encontrada até agora...
                minRatingDiff = diff; // ...atualiza a menor diferença.
                rival = { // ...e armazena os dados deste jogador como o novo rival.
                    name: name, // Nome do rival.
                    clan: row.cells[2].textContent, // Clan do rival.
                    rank: row.cells[0].textContent, // Ranking do rival.
                    tierHtml: row.cells[COL_INDEX.TIER].innerHTML, // Captura o HTML do badge do tier.
                    rating: rating, // Rating do rival.
                    flagImg: row.cells[1].querySelector('img') // Imagem da bandeira do rival.
                }; // Fim do objeto rival.
            } // Fim do if.
        }); // Fim do forEach.

        if (rival) { // Se um rival foi encontrado...
            const flagHtml = rival.flagImg ? `<img src="${rival.flagImg.src}" alt="Bandeira do rival">` : ''; // ...cria o HTML da bandeira.
            const clanText = (rival.clan && rival.clan !== '-') ? `(${rival.clan})` : ''; // ...cria o texto do clan.
            const tierBadge = rival.tierHtml ? `<div class="rival-tier">${rival.tierHtml}</div>` : ''; // Cria o HTML para o badge do tier.
            rivalContainer.innerHTML = `
                <div class="rival-card">
                    ${flagHtml}
                    <div class="rival-info">
                        <span class="rival-name">${rival.name} ${clanText}</span>
                        <div class="rival-details">
                            ${tierBadge}
                            <span><strong>Posição:</strong> #${rival.rank}</span>
                            <span><strong>Pontos:</strong> ${rival.rating}</span>
                        </div>
                    </div>
                </div>`; // ...preenche o contêiner com o card do rival.
        } // Fim do if.

        return rival; // Retorna o objeto do rival (ou null) para ser usado em outras partes (como no gráfico).
    } // Fim da função findAndDisplayRival.

    // --- Lógica da Tabela de Clans ---
    function updateClanTable() { // Função para calcular e atualizar a tabela de clans.
        const clanTableBody = document.getElementById('clans-table').querySelector('tbody'); // Seleciona o corpo da tabela de clans.

        const clanData = new Map(); // Cria um Map para agregar os dados de cada clan.
        const playerRows = tableBody.querySelectorAll('tr'); // Pega todas as linhas da tabela de jogadores.

        // 1. Recalcula os dados de cada clan
        playerRows.forEach(row => { // Itera sobre cada jogador.
            const clanName = row.cells[2].textContent; // Pega o nome do clan do jogador.
            if (clanName && clanName !== '-') { // Se o jogador pertence a um clan (não é nulo ou '-') ...
                const rating = parseInt(row.cells[3].textContent, 10) || 0; // ...pega o rating do jogador.
                if (!clanData.has(clanName)) { // Se o clan ainda não está no Map...
                    clanData.set(clanName, { totalPoints: 0, members: 0 }); // ...inicializa os dados para ele.
                } // Fim do if.
                const currentClan = clanData.get(clanName); // Pega os dados atuais do clan.
                currentClan.totalPoints += rating; // Adiciona o rating do jogador aos pontos totais do clan.
                currentClan.members += 1; // Incrementa o número de membros.
            } // Fim do if.
        }); // Fim do forEach.

        // 2. Ordena os clans pela nova pontuação
        const sortedClans = [...clanData.entries()].sort((a, b) => b[1].totalPoints - a[1].totalPoints); // Converte o Map para um array e o ordena pelos pontos totais.

        // 3. Gera o novo HTML da tabela
        clanTableBody.innerHTML = sortedClans.map(([name, data], index) => { // Mapeia os clans ordenados para criar as linhas HTML.
            return `
            <tr>
                <td>${index + 1}</td>
                <td>${name}</td>
                <td>${data.totalPoints}</td>
                <td>${data.members}</td>
            </tr>`; // Retorna o HTML da linha do clan.
        }).join(''); // Junta todas as linhas em uma única string.
    } // Fim da função updateClanTable.

    // Eventos para fechar o modal
    modalCloseBtn.addEventListener('click', () => profileModal.classList.remove('visible')); // Fecha o modal de perfil ao clicar no botão 'X'.
    profileModal.addEventListener('click', (event) => { // Adiciona um ouvinte de clique ao fundo do modal.
        // Fecha se o clique for no overlay (fundo), mas não no conteúdo do modal
        if (event.target === profileModal) { // Se o clique foi no próprio elemento do modal (o fundo)...
            profileModal.classList.remove('visible'); // ...fecha o modal.
        } // Fim do if.
    }); // Fim do ouvinte de clique.

    // --- Lógica do Modal de Perfil do Clan ---
    const clanProfileModal = document.getElementById('clan-profile-modal'); // Seleciona o modal de perfil do clan.
    const clanModalCloseBtn = document.getElementById('clan-modal-close-btn'); // Seleciona o botão de fechar do modal do clan.
    const clanTable = document.getElementById('clans-table'); // Seleciona a tabela de clans.

    function showClanProfileModal(clanName) { // Função para exibir o modal de perfil de um clan.
        // Preenche o nome do clan
        document.getElementById('clan-profile-name').textContent = clanName; // Preenche o título do modal com o nome do clan.

        // Encontra todos os membros do clan
        const allPlayers = Array.from(tableBody.querySelectorAll('tr')); // Pega todos os jogadores.
        const clanMembers = allPlayers.filter(row => row.cells[2].textContent === clanName); // Filtra para obter apenas os membros do clan selecionado.

        let totalPoints = 0; // Variável para somar os pontos totais do clan.
        const membersContainer = document.getElementById('clan-members-container'); // Seleciona o contêiner onde a lista de membros será exibida.
        membersContainer.innerHTML = ''; // Limpa a lista anterior.
        const membersFragment = document.createDocumentFragment(); // Cria um fragmento para performance.

        clanMembers.sort((a, b) => parseInt(a.cells[0].textContent, 10) - parseInt(b.cells[0].textContent, 10)).forEach(memberRow => { // Ordena os membros pelo ranking geral.
            const rank = memberRow.cells[0].textContent; // Pega o ranking do membro.
            const name = memberRow.cells[1].querySelector('span').textContent; // Pega o nome do membro.
            const rating = parseInt(memberRow.cells[3].textContent, 10); // Pega o rating do membro.
            totalPoints += rating; // Soma o rating aos pontos totais do clan.

            const memberItem = document.createElement('div'); // Cria uma div para o membro.
            memberItem.className = 'clan-member-item'; // Define a classe.
            memberItem.innerHTML = `
                <div class="clan-member-info">
                    <span class="clan-member-rank">#${rank}</span>
                    <span class="clan-member-name">${name}</span>
                </div>
                <span class="clan-member-rating">${rating}</span>
            `; // Preenche com as informações do membro.
            membersFragment.appendChild(memberItem); // Adiciona ao fragmento.
        }); // Fim do forEach.

        membersContainer.appendChild(membersFragment); // Adiciona a lista de membros ao contêiner.

        // Calcula e exibe as estatísticas do clan
        const statsContainer = document.getElementById('clan-profile-stats'); // Seleciona o contêiner de estatísticas.
        const memberCount = clanMembers.length; // Conta o número de membros.
        const averageRating = memberCount > 0 ? Math.round(totalPoints / memberCount) : 0; // Calcula a média de rating do clan.

        statsContainer.innerHTML = `
            <div class="stat-item">
                <span class="stat-label">Total Points</span>
                <span class="stat-value">${totalPoints}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Membros</span>
                <span class="stat-value">${memberCount}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Média de Rating</span>
                <span class="stat-value">${averageRating}</span>
            </div>
        `; // Preenche o contêiner com as estatísticas calculadas.

        // Exibe o modal
        clanProfileModal.classList.add('visible'); // Torna o modal visível.

        // Lógica para encontrar e exibir o rival do clan (movido para o final)
        findAndDisplayClanRival(clanName, totalPoints); // Chama a função para encontrar o rival do clan.
    } // Fim da função showClanProfileModal.

    function findAndDisplayClanRival(currentClanName, currentClanPoints) { // Função para encontrar e exibir o rival de um clan.
        const rivalContainer = document.getElementById('clan-rival-card-container'); // Seleciona o contêiner do card do rival.
        const clanTableRows = Array.from(document.querySelectorAll('#clans-table tbody tr')); // Pega todas as linhas da tabela de clans.
        let rival = null; // Variável para guardar o rival.
        let minPointsDiff = Infinity; // Variável para rastrear a menor diferença de pontos encontrada.

        if (clanTableRows.length < 2) { // Se houver menos de 2 clans...
            rivalContainer.innerHTML = '<p style="opacity: 0.7;">Não há outros clans para definir um rival.</p>'; // ...exibe uma mensagem.
            return; // Encerra a função.
        } // Fim do if.

        clanTableRows.forEach(row => { // Itera sobre cada clan na tabela.
            const clanName = row.cells[1].textContent; // Pega o nome do clan.
            if (clanName.toLowerCase() === currentClanName.toLowerCase()) { // Se for o próprio clan...
                return; // ...pula para o próximo.
            } // Fim do if.

            const points = parseInt(row.cells[2].textContent, 10) || 0; // Pega os pontos do clan.
            const diff = Math.abs(currentClanPoints - points); // Calcula a diferença de pontos.

            if (diff < minPointsDiff) { // Se a diferença for a menor até agora...
                minPointsDiff = diff; // ...atualiza a menor diferença.
                rival = { // ...e define este clan como o novo rival.
                    name: clanName, // Nome do clan rival.
                    rank: row.cells[0].textContent, // Ranking do clan rival.
                    points: points, // Pontos do clan rival.
                }; // Fim do objeto rival.
            } // Fim do if.
        }); // Fim do forEach.

        if (rival) { // Se um rival foi encontrado...
            rivalContainer.innerHTML = `
                <div class="rival-card">
                    <div class="rival-info">
                        <span class="rival-name">${rival.name}</span>
                        <div class="rival-details">
                            <span><strong>Posição:</strong> #${rival.rank}</span>
                            <span><strong>Pontos:</strong> ${rival.points}</span>
                        </div>
                    </div>
                </div>`; // ...exibe o card do rival.
        } // Fim do if.
    } // Fim da função findAndDisplayClanRival.

    // Evento para abrir o modal do clan
    clanTable.addEventListener('click', (event) => { // Adiciona um ouvinte de clique na tabela de clans.
        const row = event.target.closest('tr'); // Encontra a linha que foi clicada.
        if (!row || !row.parentElement.matches('tbody')) return; // Garante que o clique foi em uma linha do corpo da tabela.

        const clanName = row.cells[1].textContent; // Pega o nome do clan da linha clicada.
        if (clanName) { // Se o nome do clan não for vazio...
            showClanProfileModal(clanName); // ...mostra o modal de perfil para aquele clan.
        } // Fim do if.
    }); // Fim do ouvinte de clique.

    // Eventos para fechar o modal do clan
    clanModalCloseBtn.addEventListener('click', () => { // Adiciona um ouvinte de clique ao botão de fechar do modal do clan.
        clanProfileModal.classList.remove('visible'); // Esconde o modal.
    }); // Fim do ouvinte.

    clanProfileModal.addEventListener('click', (event) => { // Adiciona um ouvinte de clique ao fundo do modal do clan.
        if (event.target === clanProfileModal) { // Se o clique foi no fundo...
            clanProfileModal.classList.remove('visible'); // ...esconde o modal.
        } // Fim do if.
    }); // Fim do ouvinte.

    // --- Lógica do Modal Hall da Fama ---
    const hallOfFameBtn = document.getElementById('hall-of-fame-btn'); // Seleciona o botão que abre o Hall da Fama.
    const hallOfFameModal = document.getElementById('hall-of-fame-modal'); // Seleciona o modal do Hall da Fama.
    const hallOfFameCloseBtn = document.getElementById('hall-of-fame-modal-close-btn'); // Seleciona o botão de fechar do modal.

    function showHallOfFameModal() { // Função para calcular e exibir o Hall da Fama.
        // 1. Top Rating (pega direto da tabela já ordenada)
        const topRatingPlayers = Array.from(tableBody.querySelectorAll('tr')).slice(0, 5); // Pega os 5 primeiros jogadores da tabela (já ordenada por rating).
        const topRatingList = document.getElementById('top-rating-list'); // Seleciona a lista de Top Rating no modal.
        
        topRatingList.innerHTML = topRatingPlayers.map(row => `
                <div class="hall-list-item">
                    <div class="player-info">
                        <span class="rank">#${row.cells[0].textContent}</span>
                        <span>${row.cells[1].querySelector('span').textContent}</span>
                    </div>
                    <span class="value">${row.cells[3].textContent}</span>
                </div>
            `).join(''); // Preenche a lista com os 5 melhores jogadores.

        // 2. Top Pontuação em Partida Única
        const singleScoreMap = new Map(); // Cria um Map para armazenar a maior pontuação de cada jogador.
        matchHistory.forEach(match => { // Itera sobre todo o histórico de partidas.
            match.players.forEach(player => { // Itera sobre os jogadores de cada partida.
                const currentMax = singleScoreMap.get(player.playerName) || -Infinity; // Pega a pontuação máxima atual do jogador.
                if (player.ratingChange > currentMax) { // Se a pontuação desta partida for maior...
                    singleScoreMap.set(player.playerName, player.ratingChange); // ...atualiza o valor no Map.
                } // Fim do if.
            }); // Fim do forEach de jogadores.
        }); // Fim do forEach de partidas.
        const sortedSingleScores = [...singleScoreMap.entries()] // Converte o Map para um array.
            .sort((a, b) => b[1] - a[1]) // Ordena os jogadores pela maior pontuação.
            .slice(0, 5); // Pega apenas os 5 melhores.
        
        const topSingleScoreList = document.getElementById('top-single-score-list'); // Seleciona a lista de Top Pontuação no modal.
        topSingleScoreList.innerHTML = sortedSingleScores.map(([name, score], index) => `
                <div class="hall-list-item">
                    <div class="player-info">
                        <span class="rank">#${index + 1}</span>
                        <span>${name}</span>
                    </div>
                    <span class="value">+${score}</span>
                </div>
            `).join(''); // Preenche a lista com os dados.

        // 3. Top Win Rate (%)
        const winRatePlayers = []; // Array para armazenar jogadores elegíveis para o ranking de Win Rate.
        Array.from(tableBody.querySelectorAll('tr')).forEach(row => { // Itera sobre todos os jogadores.
            const matches = parseInt(row.cells[5].textContent, 10); // Pega o número de partidas.
            const wins = parseInt(row.cells[6].textContent, 10); // Pega o número de vitórias.
            // Inclui apenas jogadores com um número mínimo de partidas para um Win Rate significativo
            if (matches >= 10) { // Se o jogador tiver 10 ou mais partidas...
                winRatePlayers.push({ // ...adiciona-o ao array para o ranking.
                    name: row.cells[1].querySelector('span').textContent, // Nome do jogador.
                    winRate: (wins / matches) * 100 // Taxa de vitórias calculada.
                }); // Fim do push.
            } // Fim do if.
        }); // Fim do forEach.
        const sortedWinRate = winRatePlayers // Pega a lista de jogadores elegíveis.
            .sort((a, b) => b.winRate - a.winRate) // Ordena pela maior taxa de vitórias.
            .slice(0, 5); // Pega os 5 melhores.

        const topWinRateList = document.getElementById('top-win-rate-list'); // Seleciona a lista de Top Win Rate no modal.
        topWinRateList.innerHTML = ''; // Limpa o conteúdo anterior.
        if (sortedWinRate.length > 0) { // Se houver jogadores no ranking...
            topWinRateList.innerHTML = sortedWinRate.map((player, index) => ` // Gera o HTML para a lista de maiores taxas de vitória.
                    <div class="hall-list-item">
                        <div class="player-info">
                            <span class="rank">#${index + 1}</span>
                            <span>${player.name}</span>
                        </div>
                        <span class="value">${player.winRate.toFixed(1)}%</span>
                    </div>
                `).join(''); // ...preenche a lista.
        } else { // Caso contrário...
            topWinRateList.innerHTML = '<p style="opacity:0.7">Nenhum jogador com 10+ partidas.</p>'; // ...exibe uma mensagem.
        } // Fim do if/else.

        hallOfFameModal.classList.add('visible'); // Exibe o modal do Hall da Fama.
    } // Fim da função showHallOfFameModal.
    
    // Adiciona os ouvintes de evento para o modal Hall da Fama.
    hallOfFameBtn.addEventListener('click', showHallOfFameModal); // Abre o modal ao clicar no botão.
    hallOfFameCloseBtn.addEventListener('click', () => hallOfFameModal.classList.remove('visible')); // Fecha ao clicar no 'X'.
    hallOfFameModal.addEventListener('click', (event) => { // Adiciona ouvinte para fechar ao clicar no fundo.
        if (event.target === hallOfFameModal) { // Se o clique foi no fundo...
            hallOfFameModal.classList.remove('visible'); // ...fecha o modal.
        } // Fim do if.
    }); // Fim do ouvinte.


    initializeApp(); // Chama a função principal para iniciar a aplicação quando o script é executado.
}); // Fim do ouvinte de evento 'DOMContentLoaded'.