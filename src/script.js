const btn = document.querySelector('.btn');
const form = document.querySelector('.formulario')
const textRecebido = document.querySelector('#text');
const tasksArticle = document.querySelector('.tasks');
const buttonTheme = document.querySelector('.change-theme');

// Mensagem de aviso inline (substitui os alert() do navegador)
const avisoTarefas = document.createElement("p");
avisoTarefas.className = "aviso-inline";
avisoTarefas.setAttribute("role", "status");
avisoTarefas.hidden = true;
form.after(avisoTarefas);

function mostrarAviso(mensagem){
    avisoTarefas.textContent = mensagem;
    avisoTarefas.hidden = !mensagem;
}

textRecebido.addEventListener("input", () => {
    mostrarAviso("");
});

// Mensagem de estado vazio quando ainda não há tarefas
const estadoVazioTarefas = document.createElement("p");
estadoVazioTarefas.className = "estado-vazio";
estadoVazioTarefas.textContent = "Nenhuma tarefa ainda. Adicione a primeira acima.";
tasksArticle.appendChild(estadoVazioTarefas);

function atualizarEstadoVazioTarefas(){
    const temTarefas = tasksArticle.querySelectorAll(".linha-tarefa").length > 0;
    estadoVazioTarefas.hidden = temTarefas;
}


// Lendo o conteúdo salvo no LocalStorage
const dadosSalvos = localStorage.getItem("ListaTarefas");
let listaObjetos = [];



if(dadosSalvos == null){
    listaObjetos = [];
}else{
    listaObjetos = JSON.parse(dadosSalvos);
}



const modeloTarefa = document.querySelector("#modelo-tarefa");

function renderizarTarefa(tarefa) {
    const linha = modeloTarefa.content.firstElementChild.cloneNode(true);
    const buttons = document.querySelector(".buttons");
    const titulo = linha.querySelector(".initTask");
    const editar = linha.querySelector(".editar-titulo");
    const editor = linha.querySelector(".editor-titulo");
    const campo = editor.querySelector("input");
    const cancelar = editor.querySelector(".cancelar-edicao");
    const excluir = linha.querySelector(".excluir-tarefa");
    const editorDelete = linha.querySelector(".editor-delete");
    const aceitarDelete = editorDelete.querySelector(".aceitar-delete");
    const cancelarDelete = editorDelete.querySelector(".cancelar-delete");

    linha.querySelector(".descricao-tarefa").textContent = tarefa.descricao;
    titulo.textContent = tarefa.titulo || "Sem título";
    titulo.href = "tarefas.html?id=" + encodeURIComponent(tarefa.id);

    function fecharEditor() {
        editor.hidden = true;
        titulo.hidden = false;
        editar.hidden = false;
        editar.focus();
    }

    editar.addEventListener("click", () => {
        campo.value = titulo.textContent;
        titulo.hidden = true;
        editar.hidden = true;
        editor.hidden = false;
        campo.focus();
        campo.select();
    });

    editor.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const novoTitulo = campo.value.trim();

        // A página da tarefa pode ter salvo subtarefas em outra aba.
        listaObjetos = JSON.parse(localStorage.getItem("ListaTarefas") || "[]");
        const tarefaSalva = listaObjetos.find(item => item.id === tarefa.id);
        if (!tarefaSalva) {
            linha.remove();
            return;
        }

        tarefaSalva.titulo = novoTitulo;
        salvarTarefas();
        titulo.textContent = novoTitulo;
        fecharEditor();
    });

    cancelar.addEventListener("click", fecharEditor);
    editor.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape") {
            evento.preventDefault();
            fecharEditor();
        }
    });


    // Oferecendo mais segunrança ao excluir uma tarefa
    excluir.addEventListener("click", () => {
        if(editorDelete.hidden == true){
            editorDelete.hidden = false;
            excluir.hidden = true;

           aceitarDelete.onclick = async () => {
                listaObjetos = JSON.parse(
                    localStorage.getItem("ListaTarefas") || "[]"
                );

                const indice = listaObjetos.findIndex(item => {
                    return item.id === tarefa.id;
                });

                if (indice === -1) return;

                const [removida] = listaObjetos.splice(indice, 1);

                try {
                    salvarTarefas();

                } catch (erro) {
                    listaObjetos.splice(indice, 0, removida);

                    mostrarAviso("Não foi possível salvar a exclusão.");

                    return;
                }

                linha.remove();
                atualizarEstadoVazioTarefas();

                try {
                    await limparAnexos(tarefa.id);

                } catch (erro) {
                    console.error(erro);

                    mostrarAviso(
                        "Tarefa excluída, mas a limpeza dos anexos falhou."
                    );
                }
            };

            cancelarDelete.addEventListener("click", ()=>{
                editorDelete.hidden = true;
                excluir.hidden = false;
            })
        }
    });

    tasksArticle.appendChild(linha);
}

// Estou chamando o "renderizarTarefa(tarefa)" para cada item do meu Array
// Afinal, a função acima que recebe como parâmetro o objeto só funciona para um único objeto. 
listaObjetos.forEach((tarefa) => {
    renderizarTarefa(tarefa);
})
atualizarEstadoVazioTarefas();


form.addEventListener('submit', function(evento){
    evento.preventDefault();
        const tarefas = {
            id: Date.now(),
            titulo: "Sem título",
            descricao: textRecebido.value,
        };

        const descricao = textRecebido.value.trim();

        if(descricao.length < 4 || !descricao){
            mostrarAviso("Texto inválido ou vazio. Digite pelo menos 4 caracteres.");

            return;
        }

        mostrarAviso("");

        listaObjetos.push(tarefas);

        salvarTarefas();

        // Chamando minha função que renderizará toda a lógica desta interface
        renderizarTarefa(tarefas);  //Esse argumento é o meu objeto acima
        atualizarEstadoVazioTarefas();
       
        // Depois que o programa executar essa série de passos, o valor do input recebe vazio novamente
        form.reset();
});

    


function salvarTarefas(){
    // Pegando a minha lista de objetos e a transformando em ums string estrutura (Formato JSON)
   const listaEmTexto = JSON.stringify(listaObjetos);
   localStorage.setItem("ListaTarefas", listaEmTexto);

}
console.log(localStorage.getItem("ListaTarefas"));



// Mudando o tema
let icon = document.querySelector("#icon");
buttonTheme.addEventListener('click', function(){
    document.body.classList.toggle('light-theme');
    
    if( document.body.classList == "dark-theme"){
        icon.classList = "fa-solid fa-sun";
    }else{
        icon.classList = "fa-solid fa-moon";
    }
});
