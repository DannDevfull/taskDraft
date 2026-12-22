const central = document.querySelector("#central-avisos");
const contador = central.querySelector("#contador-avisos");
const lista = central.querySelector("#lista-avisos");

function atualizarCentral(){
    // Recuperando as taredas no navegador
    const texto = localStorage.getItem("ListaTarefas");

    // Converte as tarefas recuperadas em código puro ou em um Array
    const tarefas = JSON.parse(texto ?? "[]");

    // Usamos a função que criamos em avisos.js
    const avisos = criarAvisos(tarefas);

    // Estabelecendo o contador de avisos
    let pendentes = 0;

    // Remove os elementos filhos existente na lista
    // Isso evita que seja duplicados no painel
    lista.replaceChildren();

    for (const aviso of avisos){
        const chave = 
            `Taskord:lido:${aviso.tarefaId}:${aviso.subtarefaId}`;

        const versao = aviso.data + "|" + aviso.motivo;

        // Verificando se o aviso já foi lido
        const lido = localStorage.getItem(chave) === versao;

        if (!lido){
            pendentes++;
        }
        
        const item = document.createElement("li");

        const link = document.createElement("a");

        link.href = "tarefas.html?id=" 
        //  O encode... Prepara um valor para ser usado dentro de uma URL
            + encodeURIComponent(aviso.tarefasId);
        
        link.textContent =
            (lido ? "" : "Novo · ") +
            aviso.nome + " - " +
            aviso.texto + " - " +
            aviso.motivo;
        
        // Registrando a leitura no LocalStorage
        link.addEventListener("click", () =>{
            localStorage.setItem(chave, versao);
        });

        item.append(link);

        lista.append(item);
    }

    contador.textContent = String(pendentes);
}

// Quando ocorre uma execução no elemento toggle
central.addEventListener("toggle", atualizarCentral);

// Quando a página é totalmente apresentada
window.addEventListener("pageshow", atualizarCentral);

// Percebe as alterações feitas no armazenamento od navegador
window.addEventListener("storage", atualizarCentral);

atualizarCentral();
