// Os dois parâmetros nesta determinam, respectativamente:
    // Se queremos realizar uma leitura ou uma alteração no banco de dados
    // Recebe uma função contendo aquilo que queremos executar
function usarAnexos(modo, acao){
    // Estamos pedindo para que a função retorne um promessa
    // Estamos criando uma função manualmente
    // Com ela podemos trabalhar com o await
        // resolve()
        // reject()
    // Dois parâmetros fornecidos pelo construtor Promise
    return new Promise((resolve, reject) => {

        // Estamos solicitando uma abertura para o banco de dados. Ele recebe dois argumentos:
            // O nome que é o que escolhi para o banco
            // O número que é a primeira versão desse banco de dados
        const abertura = indexedDB.open("TaskordArquivo", 2);

        // Essa propriedade recebe uma função que será executada quando precisamos criar ou atualizar o banco de dados
        abertura.onupgradeneeded = () => {
            
            // A propriedade result é fornecida pela própria API do indexedDB e contém o resultado dessa operação. O resultado da solicitação acima
            const banco = abertura.result;

            // O método aqui cria um local para armazenar nossos objetos
            // As propriedades identificará exclucivamente cada registro
                // O banco gerará os identificadores automáticamente
            let tabela;
            if(banco.objectStoreNames.contains("anexos")){
                tabela = abertura.transaction.objectStore("anexos");
            }else{
                tabela = banco.createObjectStore("anexos",{
                    keyPath: "id",
                    autoIncrement: true,
                });
            }

            if(!tabela.indexNames.contains("porTarefa")){
                tabela.createIndex("porTarefa", "tarefaId");
            }

             if (tabela.indexNames.contains("porRascunho")) {
                tabela.deleteIndex("porRascunho");
            }

            // Estamos criando um índice composto. 
            // Essa isntrução permitirá consultar anexos individualmente por rascunhos
            tabela.createIndex(
                "porRascunho",
                ["tarefaId", "rascunhoId"]
            );

        };

        // Detectar falhas ao abrir o banco de dados
        abertura.onerror = () => {
            reject(abertura.error);
        }
        
        // Essa função funciona quando a abertura for um sucesso
        abertura.onsuccess = () => {
            const banco = abertura.result;

            // Inicia uma transação
            const transacao = banco.transaction(
                "anexos",
                modo
            );

            // Acessamos a coleção desejada
            const tabela = transacao.objectStore("anexos");

            // Guardará uma solicitação que poderá receber um resultado
            let pedido;

            // Informar que a transação foi concluída com sucesso
            transacao.oncomplete = () => {
                // Acessar o resultado caso exista uma solicitação
                resolve(pedido?.result);
            };

            // Detectar o cancelamento de transação
            transacao.onabort = () => {
                reject(transacao.error);
            };

            try{
                // Executar a função recebida como parâmetro
                pedido = acao(tabela);

            }catch(erro){
                transacao.abort();
                reject(erro)
            }

            banco.close();
        };
    });
}

function limparAnexos(tarefaId, rascunhoId){
    return usarAnexos("readwrite", tabela => {

        const busca = rascunhoId === undefined
        ? tabela.index("porTarefa").getAllKeys(tarefaId) // O método getAllKeys recupera os identificadores dos registros encontrados
        : tabela.index("porRascunho").getAllKeys(
            [tarefaId, rascunhoId]
        );

        busca.onsuccess = () =>{
            for(const id of busca.result) {
                tabela.delete(id);
            };
        };
    });
}

function criarPainelAnexar(tarefaId, rascunhoId){
    const painel = document.createElement("fieldset");

    painel.className = "anexos";

    painel.innerHTML = `
        <legend>Anexos</legend>
        <button type="button">
            Anexar arquivos
        </button>
        <input type = "file" multiple hidden>

        <p role = "status"></p>

        <ul role = "list"></ul>
    `;

    const anexar = painel.querySelector("button");
    const campo = painel.querySelector("input");
    const lista = painel.querySelector("ul");
    const aviso = painel.querySelector("p");
    
    async function atualizar(gravar) {
        painel.disabled = true;
        aviso.textContent = "Atualizando anexos...";

        try{
            if(gravar){
                await usarAnexos("readwrite", gravar);
            }

            const registros = await usarAnexos(
                "readonly",
                tabela => tabela.index("porRascunho")
                    .getAll([tarefaId, rascunhoId])
            );

            lista.replaceChildren();

            registros.forEach(mostrarArquivo);

            aviso.textContent = 
                "Arquivos anexados: " + registros.length;
        }catch(erro){
            aviso.textContent =
            erro?.name === "QuotaExceededError"
                ? "Espaço insuficiente. Escolha menos arquivos ou libere espaço."
                : "Não foi possível acessar os anexos.";

            console.log(erro);
        }finally{
            painel.disabled = false;
        }
    }

    function mostrarArquivo({id, arquivo}){
        const item = document.createElement("li");
        const nome = document.createElement("span");
        const div = document.createElement("div");
        const buttonBaixar = document.createElement("button");
        const buttonRemove = document.createElement("button");

        nome.id = "nameArquivo";
        div.classList.add("buttonArquivo");

        nome.textContent = 
            arquivo.name + " . " +

            // Math.ceil arredonda o número para cima
            Math.ceil(arquivo.size / 1024) + "KiB";

            item.append(nome);

            function botao(texto, acao) {
                const button = document.createElement("button")

                button.type = "button";
                button.textContent = texto;

                button.setAttribute(
                    "aria-label",
                    texto + " " + arquivo.name
                );

                button.addEventListener("click", acao);

                item.append(button);
            }

            function botaoBaixar(texto, acao) {
                
                buttonBaixar.type = "button";
                buttonBaixar.textContent = texto;

                buttonBaixar.setAttribute(
                    "aria-label",
                    texto + " " + arquivo.name
                );

                buttonBaixar.addEventListener("click", acao);

            }

            function botaoRemove(texto, acao) {
                
                buttonRemove.type = "button";
                buttonRemove.textContent = texto;

                buttonRemove.setAttribute(
                    "aria-label",
                    texto + " " + arquivo.name
                );

                buttonRemove.addEventListener("click", acao);

            }

            div.append(
                buttonBaixar,
                buttonRemove
            )

            item.append(div)

            // Verificando a extensão
            // Expressão conhecida como Regex
            if(/\.(pdf|png|jpe?g|webp|txt|docx)$/i.test(arquivo.name)) {
                botao("Ver", () => {
                    verAnexo(arquivo);
                });
            }

            botaoBaixar("baixar", () =>{
                const link = document.createElement("a");
                const dados = arquivo.slice(
                    0,
                    arquivo.size,
                    "application/octet-stream"
                );

                link.href = URL.createObjectURL(dados);
                link.download = arquivo.name;

                link.click();

                setTimeout(() =>{
                    URL.revokeObjectURL(link.href);
                }, 60000);
            });


            // Confirmação inline para remover o anexo (sem usar confirm() do navegador)
            const confirmacao = document.createElement("div");
            confirmacao.className = "confirmar-exclusao";
            confirmacao.hidden = true;

            const pergunta = document.createElement("span");
            pergunta.textContent = "Remover?";

            const btnSim = document.createElement("button");
            btnSim.type = "button";
            btnSim.textContent = "Sim";

            const btnNao = document.createElement("button");
            btnNao.type = "button";
            btnNao.textContent = "Não";

            const botoesConfirmar = document.createElement("div");
            botoesConfirmar.append(btnSim, btnNao);
            confirmacao.append(pergunta, botoesConfirmar);

            btnNao.addEventListener("click", () => {
                confirmacao.hidden = true;
                buttonBaixar.hidden = false;
                buttonRemove.hidden = false;
                buttonRemove.focus();
            });

            btnSim.addEventListener("click", async () => {
                await atualizar(tabela => tabela.delete(id));

                anexar.focus();
            });

            botaoRemove("Remover", () => {
                buttonBaixar.hidden = true;
                buttonRemove.hidden = true;
                confirmacao.hidden = false;
                btnNao.focus();
            });

            div.append(confirmacao);

            lista.append(item);
    }

    anexar.onclick = () => campo.click();
    campo.addEventListener("change", () => {
        const arquivos = Array.from(campo.files);

        campo.value = "";

        if(!arquivos.length) return;

        atualizar(tabela => {
            for(const arquivo of arquivos){
                tabela.add({
                    tarefaId,
                    rascunhoId,
                    arquivo
                });
            }
        });
    });

    atualizar();

    return painel;
}


async function verAnexo(arquivo) {
    // Ele elemento nativo do HTML permite criarmos uma janela sobreposta
    const janela = document.createElement("dialog");

    janela.className = "previa-anexo";

    janela.setAttribute("aria-label", arquivo.name);

    janela.innerHTML = `
        <button type = "button">Fechar</button>
        <div>Carregando...</div>
    `;

    const area = janela.querySelector("div");

    let url;

    janela.querySelector("button").onclick = () => {
        janela.close();
    };

    janela.onclose = () => {
        if (url) {
            URL.revokeObjectURL(url);
        }

        janela.remove();
    };

    document.body.append(janela);

    // Abre a janela sobreposta e impede temporáriamente a interação com os elementos que estão atrás dela.
    janela.showModal();

    try{
         if (/\.docx$/i.test(arquivo.name)) {

            // Transforma o conteúdo do arquivo em uma representação de dados binários que podem ser processados pelo Js
            const arrayBuffer = await arquivo.arrayBuffer();

            // A biblioteca mammoth interpreta o documento DOCX e extrai o seu conteúdo textual
            // O método extract desconsidera a formatação original do documento
            const texto = await window.mammoth.extractRawText({
                arrayBuffer
            });

            area.textContent =
                texto.value || "Documento sem texto.";
         }else if (/\.txt$/i.test(arquivo.name)){
            area.textContent =
                await arquivo.slice(0, 102400).text();

                if(arquivo.size > 102400){
                    area.textContent += "\n… Prévia abreviada.";
                }
         } else {
            const pdf = /\.pdf$/i.test(arquivo.name);
            
            if(pdf && navigator.pdfViewerEnabled === false){
                area.textContent =
                    "Este navegador não exibe PDF. Clique em baixar.";

                    return;
            }

            const elemento = document.createElement(
                pdf ? "iframe" : "img"
            );

            const dados = pdf
                ? arquivo.slice(0, arquivo.size, "application/pdf")
                : arquivo;

                // Esse método cria um endereço temporário para acessar o arquivo armazenado no navegador
                url = URL.createObjectURL(dados);

                elemento.src = url;
                elemento.title = arquivo.name;
                elemento.alt = arquivo.name;

                area.replaceChildren(elemento);

         }
    }catch{
        area.textContent =
            "Prévia indisponível. Tente baixar para abrir o original.";
    }


}