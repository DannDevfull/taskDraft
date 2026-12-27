const central = document.querySelector("#central-avisos");
const contador = central.querySelector("#contador-avisos");
const lista = central.querySelector("#lista-avisos");
const lerTodos = central.querySelector("#ler-todos");
const vazio = central.querySelector("#sem-avisos");

// Recuperando os avisos
function obterAvisos(){
    // Recuperando as taredas no navegador
    const texto = localStorage.getItem("ListaTarefas");

    // Converte as tarefas recuperadas em código puro ou em um Array
     // Usamos a função que criamos em avisos.js
    return criarAvisos(JSON.parse(texto ?? "[]"));
}


// Criando a chave de leitura
function chaveLeitura(aviso){
    return `Taskord:lido:${aviso.tarefaId}:${aviso.subtarefaId}`;
}


// Identificando a versão
function versao(aviso){
    return aviso.data + "|" + aviso.motivo;
}


// Registrando a leitura no LocalStorage
function marcarLido(aviso){

    localStorage.setItem(
        chaveLeitura(aviso),
        versao(aviso),
    );
}


function atualizarCentral(){
    
    const avisos = obterAvisos();

    // Estabelecendo o contador de avisos
    let pendentes = 0;

    // Remove os elementos filhos existente na lista
    // Isso evita que seja duplicados no painel
    lista.replaceChildren();

    for (const aviso of avisos){
        
        const lido = 
            localStorage.getItem(chaveLeitura(aviso)) === versao(aviso);

        if (!lido){
            pendentes++;
        }
        
        const item = document.createElement("li");

        const link = document.createElement("a");

        if (!lido){
            item.classList.add("aviso-nao-lido");
        }

        link.href = "tarefas.html?id=" 
        //  O encode... Prepara um valor para ser usado dentro de uma URL
            + encodeURIComponent(aviso.tarefasId)
            + "#subtarefa-"
            + encodeURIComponent(aviso.subtarefaId);
        
        link.textContent =
            aviso.nome + " - " +
            aviso.texto + " - " +
            aviso.motivo;
        
        // Registrando a leitura no LocalStorage
        link.addEventListener("click", () =>{
           marcarLido(aviso);

        //    A propriedade Open é nativa do elemento details; True mantem-o aberto, false, fechado.
           central.open = false;
        });

        item.append(link);

        lista.append(item);
    }

    contador.textContent = String(pendentes);

    // Exibição da mensagem de lista vazia
    vazio.hidden = avisos.length > 0;  // Se true, hidden funcionará, Se for False, hidden não funcionará

    lerTodos.disabled = pendentes === 0;  // Se true, o botão será desabilitado; se for False, será habilitado
}


lerTodos.addEventListener("click", () =>{
    for(const aviso of obterAvisos()){
        marcarLido(aviso);   
    }

    atualizarCentral();
})

// Quando ocorre uma execução no elemento toggle
central.addEventListener("toggle", atualizarCentral);

// Quando a página é totalmente apresentada
window.addEventListener("pageshow", atualizarCentral);

// Percebe as alterações feitas no armazenamento od navegador
window.addEventListener("storage", atualizarCentral);

atualizarCentral();
