// O que esse novo script deve fazer?
// Ele precisa ler o que está escrito depois do ponto de interrogação
const parametros = new URLSearchParams(window.location.search);
const idParams = Number(parametros.get("id"));

// Pegando o meu objeto no LocalStorage
const tarefas = localStorage.getItem("ListaTarefas");

// Essa variável funcionará como um array dos objetos (listas de objetos)
let listaObjetos;

// validando se o meu objetos adquirido está preenchido ou não
// Caso esteja preenchido, ele descompactará o objeto que está em string para código puro
if (tarefas == null){
    listaObjetos = [];
}else{
    listaObjetos = JSON.parse(tarefas);
}


// Selecionando o seletor que está em meu HTML, preparando para colocar elemento dentro dele pelo JS
const containerLayout = document.querySelector(".tarefaName");
// Status das tarefas
const status = document.querySelector(".status");

// Validando se o ID do meu Objeto é o mesmo puxado da URL
const comparandoTarefas = listaObjetos.find( (tarefaAtual) => {
    return tarefaAtual.id === idParams;
});

// Caso seja o mesmo, o meu "comparandoTarefas" (que contém meu objeto inteiro) vai ser usado para inserir o conteúdo no HTML
if (comparandoTarefas){
    let titleN2 = document.createElement("h2");
    let titleN3 = document.createElement("h3");

    titleN2.textContent = comparandoTarefas.titulo;
    titleN3.textContent = comparandoTarefas.descricao;

    containerLayout.appendChild(titleN2);
    containerLayout.appendChild(titleN3);

    
    // Títulos do Status da tarefa
    // Esse cloneNode faz com que a mesma linha opere nos dois lugares, pois a appendChild move os elemento
    // Logo, estamos criando uma cópia do texto e o original continua intacto
    status.appendChild(titleN2.cloneNode(true));
    status.appendChild(titleN3.cloneNode(true));
}else{
    let paragrafo = document.createElement("p");
    paragrafo.textContent = "tarefa não encontrada!";
    containerLayout.appendChild(paragrafo);
}


// Aplicando o calendário no projeto
if(comparandoTarefas) {
    // 
    const agenda = document.querySelector("#agenda-tarefa");
    const grade = agenda.querySelector(".calendar");

    // O Id faz com que suas próprias tarefas tenha sua marcações
    const prefixo = "Taskord:dia" + comparandoTarefas.id + ":";


    // Mostra a seção antes de a biblioteca calcular o tamanho da grade
    agenda.hidden = false;

    const calendario = new FullCalendar.Calendar(grade, {
        initialView: "dayGridMonth", // Abre mostrando o mês
        locale: "pt-br",             // Usa os nomes em português
        height: "auto",              // Ajusta a altura do conteúdo
        fixedWeekCount: false,       // Mostra as semanas necessárias
        headerToolbar: {
            left: "prev",
            center: "title",
            right: "next",
        },
        dayCellDidMount(info){
            // Lê o atributo data-date do quadrado. Ex.: "2026-12-08"
            const dia = info.el.dataset.date;
            if(!dia) {
                return;
            }
            // Junta a terefa e a data para identificar uma única marcação
            const chave = prefixo + dia;

            // Este botão transparente vai ocupar o quadrado inteiro do dia.
            const botao = document.createElement("button");
            botao.type = "button";
            botao.className = "marcar-dia";

            // Dá ao botão um nome completo para quem usa leitor de tela

            botao.setAttribute(
                "aria-label",
                info.date.toLocaleDateString("pt-br", {dateStyle: "full"})
            );

            function mostrarMarca(){
                // A comparação resulta em true ou false
                const marcado = localStorage.getItem(chave) === "1";
                botao.setAttribute("aria-pressed", String(marcado));
            }


            // Esta função roda quando a pessoa toca ou clica no dia
            botao.addEventListener("click", () =>{
                if(localStorage.getItem(chave) === "1"){
                    localStorage.removeItem(chave);
                }else{
                    localStorage.setItem(chave, "1");
                }
                mostrarMarca();
            });

            // recupera a aparência certa quando o mês abre
            mostrarMarca();

            // Coloca o botão dentro do quadrado correpondente
            info.el.append(botao);
        }
    });

    calendario.render();
}

// Colocando uma IA no projeto
const formIA = document.querySelector("#form-ia");
const campo = document.querySelector("#prompt");
const saida = document.querySelector(".resposta");
const enviar = formIA.querySelector('button[type="submit"]');

formIA.addEventListener("submit", async (evento) =>{
    evento.preventDefault();
    
    if(enviar.disabled){
        return;
    }

    // Recebe o valor de texto sem espaços vazios
    const pergunta = campo.value.trim();

    if(pergunta.length < 20){
        saida.textContent = "Escreva pelo menos 20 caracteres.";
        return;
    }

    if(!comparandoTarefas || !window.puter?.ai?.chat){
        saida.textContent = "Confira se a tarefa abriu e/ou se a Inteligência Artificial carregou.";
        return;
    }

    enviar.disabled = true;
    saida.textContent = "Pensando...";

    try{
        const resultado = await window.puter.ai.chat([
            {
                role:"system",
                content: "Você é o assistente do Taskord. Responda em português de forma objetiva; não ofereça perguntas no final de cada explicação, pois no contexto dessa aplicação você não guarda as perguntas e resposta em sua memória. Portanto, seja objetivo, claro e preciso em suas soluções"
                    + "com passos concretos para a tarefa. Os dias marcados são "
                    + "datas escolhidas pelo usuário. Só considere uma data como "
                    + "prazo se ele disser isso. Se faltar informação para "
                    + "definir prioridade, peça o dado necessário."
                    + "Ajude-o com todas as dúvidas em relação as tarefas do usuário"
                    +"Evite caracteres como o *, prefira, no entanto, colocar a palavra importante em negrito"
            },
            {
                role:"user",
                content: pergunta,
            }
        ], {
             model: "gpt-6-luna",
             provider: "openai",
        });

        const texto = resultado?.message?.content;

        if(typeof texto !== "string" || !texto.trim()){
            throw new Error("Resposta sem texto.");
        }
        saida.textContent = texto;
        

    } catch(erro){
        console.error("Falha ao consulta ao Puter", erro);
        saida.textContent = "A consulta falhou. Confira a conexão e o acesso ao Puter e tente novamente.";

    } finally{
        enviar.disabled = false;
    }

    // Resetando o valor digitado no campo ao submeter a resposta 
    campo.value = "";
})






// Possibilitando a criação de "Subtarefas"
const addtarefas = document.querySelector(".btnTask");
const formTask = document.querySelector("#formTarefa");
const overlay = document.querySelector("#overlay");
const enviarForm =document.querySelector(".btn-form");


// O que acontece ao clicar em adicionar mais tarefas
addtarefas.addEventListener("click", () =>{
    overlay.classList.remove("oculto");
})


// O que acontece ao clicar quando se cria a nova tarefa
// O objeto será salvo no LocalStorage
enviarForm.addEventListener("click",(evento) =>{
    const textoSubTarefa = document.querySelector("#subtarefa").value.trim();
    const prioridade = document.querySelector("#taskPrioridade").value;
    const dataTarefas = document.querySelector("#dateTask").value;

    if(textoSubTarefa == ""){
        alert("O campo está vazio. Preencha-o e tente novamente");
    }else{
        evento.preventDefault();
        const subtarefas = {
            id: Date.now(),
            texto: textoSubTarefa,
            prioridade: prioridade,
            data: dataTarefas,
            status: "Pendente",
        }
    
        comparandoTarefas.subtarefas.push(subtarefas);
    
        
        overlay.classList.add("oculto");
    
        RenderizarSubTarefa(subtarefas);
        formTask.reset();
        atualizarStatusCards();
        salvarLista();
    }

})

// Permitindo fechar o formulário ao clicar fora dele
overlay.addEventListener("click", (evento) =>{
    if(evento.target === overlay){
        overlay.classList.add("oculto");
        addtarefas.focus();
        salvarLista();
    }
})


// Criando as áreas de textos
const CampoTexto = document.querySelector(".btn-rascunho");
CampoTexto.addEventListener("click", (button) => {
    const novoRascunho = {
        id: Date.now(),
        texto: "",
    }
    comparandoTarefas.novoRascunho.push(novoRascunho);
    RenderizarRascunhos(novoRascunho);
    salvarLista();
})




if(comparandoTarefas && !comparandoTarefas.subtarefas){
    comparandoTarefas.subtarefas = [];
}

if(comparandoTarefas && !comparandoTarefas.novoRascunho){
    comparandoTarefas.novoRascunho = [];
}


function RenderizarSubTarefa(subtarefa){
    // Criando as Subtarefas
    const createdTask = document.querySelector(".createdTasks");
    const article = document.createElement("article");
    const titleN3 = document.createElement("h3");
    const prioridade = document.createElement("p");
    const status = document.createElement("select");
    const option = document.createElement("option");
    const optionTwo = document.createElement("option");
    const optionThree = document.createElement("option");
    const buttonEx = document.createElement("button");

    titleN3.textContent = subtarefa.texto;
    option.textContent = "Pendente";
    optionTwo.textContent = "Em andamento";
    optionThree.textContent = "Concluídas";
    prioridade.textContent = subtarefa.prioridade;
    buttonEx.textContent = "Excluir tarefa";


    // Possibilitando e atualizando as opções de status
    status.appendChild(option);
    status.appendChild(optionTwo);
    status.appendChild(optionThree);
    status.value = subtarefa.status;

    status.addEventListener("change", () =>{
        subtarefa.status = status.value;
        atualizarStatusCards();
        salvarLista();
    })


    // Excluir tarefa
    buttonEx.addEventListener("click", () => {
        article.remove();
        const indice = comparandoTarefas.subtarefas.findIndex((subtarefas) =>{
            return subtarefas.id === subtarefa.id;
        });

        if(indice != -1){
            comparandoTarefas.subtarefas.splice(indice, 1);
        }else{
            console.log("Indíce -1 encontrado");
        }
        atualizarStatusCards();
        salvarLista();
    })




    article.appendChild(titleN3);
    article.appendChild(status);
    article.appendChild(prioridade);
    article.appendChild(buttonEx);

    createdTask.appendChild(article);

    salvarLista();
}


function RenderizarRascunhos(rascunhos){
    const article = document.createElement("article");
    const areaCreated = document.querySelector(".rascunhos");
    const CampoDeTexto = document.createElement("textarea");
    const buttonDelete = document.createElement("button");

    buttonDelete.classList.add("delete-btn");
    buttonDelete.textContent = "Excluir Rascunho";

    CampoDeTexto.classList.add("ideias");
    CampoDeTexto.value = rascunhos.texto;

    CampoDeTexto.addEventListener("input", () =>{
        rascunhos.texto = CampoDeTexto.value;
        salvarLista();
    });

    salvarLista();
    article.appendChild(CampoDeTexto);
    article.appendChild(buttonDelete);
    areaCreated.appendChild(article);


    // Excluindo tarefa
    buttonDelete.addEventListener("click", ()=>{
        article.remove();
        const indice = comparandoTarefas.novoRascunho.findIndex((rascunho) =>{
            return rascunho.id === rascunhos.id;
        });

        if(indice != -1){
            comparandoTarefas.novoRascunho.splice(indice, 1);
        }else{
            console.log("Indíce -1 encontrado");
        }
        salvarLista();
    })

}
if(comparandoTarefas){
    comparandoTarefas.novoRascunho.forEach((rascunhos) =>{
        RenderizarRascunhos(rascunhos);
    })
}




// Protegendo a chamada com o if
if(comparandoTarefas){
    comparandoTarefas.subtarefas.forEach((tarefa) => {
        RenderizarSubTarefa(tarefa);
    });
    atualizarStatusCards();
}


function salvarLista(){
    const listaEmTexto = JSON.stringify(listaObjetos);
    localStorage.setItem("ListaTarefas", listaEmTexto);
}



// Contabilizando as tarefas concluídas, pendentes, em andamento e o total
function atualizarStatusCards(){
    const totalTarefas = document.querySelector('[data-status="Total"]');
    const pendente = document.querySelector('[data-status="Pendente"]');
    const andamento = document.querySelector('[data-status="Em andamento"]');
    const concluídas = document.querySelector('[data-status="Concluídas"]');

    totalTarefas.textContent = comparandoTarefas.subtarefas.length;

    pendente.textContent = comparandoTarefas.subtarefas.filter(item => item.status === "Pendente").length;

    andamento.textContent = comparandoTarefas.subtarefas.filter(item => item.status === "Em andamento").length;

    concluídas.textContent = comparandoTarefas.subtarefas.filter(item => item.status === "Concluídas").length;

} 








// Mudar tema
const themaChange = document.querySelector(".change-theme");
let icon = document.querySelector("#icon");
themaChange.addEventListener("click", () =>{
    document.body.classList.toggle("light-theme");

    if(document.body.classList == "dark-theme"){
        icon.classList = "fa-solid fa-sun";
    }else{
        icon.classList ="fa-solid fa-moon";
    }
})