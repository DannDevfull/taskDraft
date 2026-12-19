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
        const abertura = indexedDB.open("TaskordArquivo", 1);

        abertura.onupgradeneeded = () => {
            const banco = abertura.result;

            const tabela = banco.createObjectStore("anexos", {
                keyPath: "id",
                autoIncrement: true,
            });

            tabela.createIndex("porTarefa", "tarefaId");

            tabela.createIndex(
                "porRascunho",
                ["tarefaId", "racunhosId"]
            );

        };
        abertura.onerror = () => {
            reject(abertura.error);
        }
            
        abertura.onsuccess = () => {
            const banco = abertura.result;

            const trasancao = banco.transaction(
                "anexos",
                modo
            );
            const tabela = trasancao.objectStore("anexos");

            let pedido;

            trasancao.oncomplete = () => {
                resolve(pedido?.result);
            };

            trasancao.onabort = () => {
                reject(transacao.error);
            };

            try{
                pedido = acao(tabela);
            }catch(erro){
                transacao.abort();
                reject(erro)
            }

            banco.close();
        };
    });
}