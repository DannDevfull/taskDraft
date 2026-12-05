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
    paragrafo.textContent = "tarefa não encontrada!"
    containerLayout.appendChild(paragrafo);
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
const campo = document.querySelector("#promtp");
const saida = document.querySelector(".resposta");
const enviar = document.querySelector("button");







