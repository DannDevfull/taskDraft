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
const containerLayout = document.querySelector("#tarefaName");
// Status das tarefas (o cartão pai que guarda o título clonado, o texto fixo e a .lista-prazos)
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
    // Usamos prepend no .status para o título ficar no topo, sem ser apagado quando a .lista-prazos for atualizada
    status.prepend(titleN2.cloneNode(true));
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
                // Recalcula o painel de prazos na hora sempre que um dia for marcado ou desmarcado
                atualizarAgendaStatus();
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

    if(pergunta.length < 10){
        saida.textContent = "Escreva pelo menos 10 caracteres.";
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
        atualizarAgendaStatus();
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


// Criando os prazos das tarefas e cruzando com as datas marcadas no calendário

// 1. Converte uma data no formato "YYYY-MM-DD" para um objeto Date local sem erro de fuso horário
// (Sem "T00:00:00", o JS interpreta como meia-noite UTC e, no Brasil UTC-3, volta para o dia anterior às 21h)
function criarDataLocal(dataISO){
    return new Date(dataISO + "T00:00:00");
}

// 2. Formata um objeto Date para o padrão brasileiro abreviado, ex.: "30 dez 2026"
function formatarDataCurta(dataObj){
    return dataObj.toLocaleDateString("pt-br", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

// 3. Lê todas as datas marcadas no FullCalendar para esta tarefa específica no localStorage
function obterDatasMarcadasCalendario(){
    if(!comparandoTarefas){
        return [];
    }

    const prefixo = "Taskord:dia" + comparandoTarefas.id + ":";

    // Object.keys(localStorage) gera um array com os nomes de todas as chaves salvas
    return Object.keys(localStorage)
        // Mantém apenas as chaves desta tarefa que estejam marcadas ("1")
        .filter((chave) => chave.startsWith(prefixo) && localStorage.getItem(chave) === "1")
        // Remove o prefixo para sobrar só a data no formato "YYYY-MM-DD"
        .map((chave) => chave.replace(prefixo, ""))
        // Como o formato ISO começa pelo ano, .sort() já ordena cronologicamente da menor para a maior data
        .sort();
}

// 4. Monta o texto amigável da contagem regressiva de dias até a data limite
function formatarContagemDias(diasRestantes, dataFormatada){
    if(diasRestantes > 1){
        return `Faltam ${diasRestantes} dias (${dataFormatada})`;
    }
    if(diasRestantes === 1){
        return `Falta 1 dia — vence amanhã (${dataFormatada})`;
    }
    if(diasRestantes === 0){
        return `Vence hoje (${dataFormatada})!`;
    }
    if(diasRestantes === -1){
        return `Atrasada há 1 dia (${dataFormatada})`;
    }
    // Math.abs transforma o número negativo em positivo para exibir na frase
    return `Atrasada há ${Math.abs(diasRestantes)} dias (${dataFormatada})`;
}

// 5. Calcula dias restantes e cruza cada subtarefa com o calendário, desenhando dentro de .lista-prazos
function atualizarAgendaStatus(){
    const prazoLista = document.querySelector(".lista-prazos");

    // Proteção caso o container não exista no HTML
    if(!prazoLista){
        return;
    }

    // Limpa o container antes de redesenhar para não duplicar avisos antigos
    prazoLista.innerHTML = "";

    // Se o ID da URL não corresponder a nenhuma tarefa, exibe aviso e interrompe a função (early return)
    if(!comparandoTarefas){
        const error = document.createElement("p");
        error.textContent = "Não foi possível encontrar a tarefa";
        prazoLista.appendChild(error);
        return;
    }

    // Busca as datas marcadas no calendário e identifica a última data estabelecida pelo usuário
    const datasMarcadas = obterDatasMarcadasCalendario();
    const ultimaDataMarcada = datasMarcadas.length > 0
        ? datasMarcadas[datasMarcadas.length - 1]
        : null;

    // Filtra apenas subtarefas que possuem data definida e que ainda não foram concluídas
    // Ordena da data mais próxima para a mais distante usando localeCompare
    const subtarefas = comparandoTarefas.subtarefas || [];
    const tarefasComPrazo = subtarefas
        .filter((subtarefa) => subtarefa.data && subtarefa.status !== "Concluídas")
        .sort((a, b) => a.data.localeCompare(b.data));


    // Cria a data de hoje e zera horas/minutos/segundos/ms para comparar dias inteiros com exatidão
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    // Quantidade de milissegundos em 1 dia inteiro (1000ms * 60s * 60min * 24h)
    const MS_POR_DIA = 1000 * 60 * 60 * 24;

    tarefasComPrazo.forEach((subtarefa) => {
        const itemPrazo = document.createElement("article");
        itemPrazo.classList.add("prazo-item");

        const heading4 = document.createElement("h4");
        const contagemText = document.createElement("p");
        const alertText = document.createElement("p");

        heading4.textContent = subtarefa.texto;

        // Converte a data da subtarefa e calcula a diferença em dias até hoje
        const dataPrazo = criarDataLocal(subtarefa.data);
        const dataFormatada = formatarDataCurta(dataPrazo);
        const diasRestantes = Math.round((dataPrazo - hoje) / MS_POR_DIA);

        contagemText.textContent = formatarContagemDias(diasRestantes, dataFormatada);

        // Cruza o prazo da subtarefa com as datas marcadas no calendário pelo usuário
        if(ultimaDataMarcada && subtarefa.data === ultimaDataMarcada){
            alertText.classList.add("prazo-calendario");
            alertText.textContent = `Finaliza a última data marcada no calendário: ${dataFormatada}`;
        }else if(datasMarcadas.includes(subtarefa.data)){
            alertText.classList.add("prazo-calendario");
            alertText.textContent = `Finaliza em data marcada no calendário: ${dataFormatada}`;
        }else if(ultimaDataMarcada && subtarefa.data > ultimaDataMarcada){
            const dataLimiteFormatada = formatarDataCurta(criarDataLocal(ultimaDataMarcada));
            alertText.classList.add("prazo-alerta");
            alertText.textContent = `Ultrapassa a data marcada em: ${dataLimiteFormatada} (prazo: ${dataFormatada})`;
        }

        itemPrazo.appendChild(heading4);
        itemPrazo.appendChild(contagemText);

        // Só anexa o parágrafo de alerta se alguma das condições do calendário tiver sido ativada
        if(alertText.textContent !== ""){
            itemPrazo.appendChild(alertText);
        }

        prazoLista.appendChild(itemPrazo);
    });
}



// Sistemas de Notificações
// Date é um recurso nativo do JS que permite trabalharmos com datas.
// new cria uma nova instância desse objeto
function classificarPrazo( subtarefa, agora = new Date()){
    if(!subtarefa.data || subtarefa.status === "Concluídas"){
        // Lemos dessa forma: Se a tarefa estiver sem data ou já estiver concluída, encerre a função
        return null;
    }

    const hoje = new Date(agora);
    hoje.setHours(0, 0, 0, 0); // setHours é o método nativo dos objetos Date e permite modificar as horas, minutos, seg. e miliseg.

    const prazo = new Date(subtarefa.data + "T00:00:00"); //Transformamos esse texto em um objeto de data que interpretado no horário local.

    const msPorDia = 24 * 60 * 60 * 1000; // Descobrindo quantos milissegundos existem em 24h
    const dias = Math.round((prazo - hoje) / msPorDia); // Math é o objeto nativo do Js que disponibiliza operações matemáticas o método round arredonda o número
    

    // Classificando o vencimento
    if(dias < 0) return "Atrasada!";

    if(dias === 0) return "Vence hoje!";

    if(dias === 1) return "Vence amanhã!";

    return null;
}



// Criando os avisos
function criarAvisos(tarefas, agora = new Date()){

    const avisos = [];

    // Esse é um laço de repetição nativo do JS e podemos lê-la assim:
    // Para cada tarefa existente dentro do array tarefas, executes aquilo que estão dentro das chaves
    // tarefa que recebe o conteúdo do array durante a respectiva repetição
    for(const tarefa of tarefas){
        let nome = tarefa.titulo;
        if(!nome || nome === "Sem título"){
            nome = tarefa.descricao || "Tarefa";
        }


        // Esse operador permite realizarmos algo caso subtarefas for igual a null ou undefined
        const subtarefas = tarefas.subtarefas ?? []; // Se chama Nullish Coalescing Operator Ou operador de coalescência nula 
        for(const subtarefa of subtarefas){
            const motivo = classificarPrazo(subtarefa, agora);
    
            if(motivo === null) continue; // Aqui nós temos outra instrução nativa do JS. Ela interrompe a repetição atual e avança para a próxima repetição do laço

            avisos.push({
                tarefasId: tarefas.id,
                subtarefaId: subtarefa.id,
                nome: nome,
                texto: subtarefa.texto,
                data: subtarefa.data,
                motivo: motivo,
            });
        }
    }

    avisos.sort((a, b) => { 
        a.data.localeCompare(b.data); //LocaleCompare() é o método nativo que compara a ordem entre dois textos
    })

    return avisos;
}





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
    const containerbuttons = document.createElement("div");
    const buttonEx = document.createElement("button");
    const buttonConcluir = document.createElement("button");

    titleN3.textContent = subtarefa.texto;
    option.textContent = "Pendente";
    optionTwo.textContent = "Em andamento";
    prioridade.textContent = subtarefa.prioridade;
    buttonEx.textContent = "Excluir tarefa";
    buttonConcluir.textContent = "Finalizar tarefa";
    containerbuttons.append(
        buttonEx,
        buttonConcluir
    )
    containerbuttons.classList.add("buttons-ExAdd");


    // Possibilitando e atualizando as opções de status
    status.appendChild(option);
    status.appendChild(optionTwo);
    status.value = subtarefa.status;

    status.addEventListener("change", () =>{
        subtarefa.status = status.value;
        atualizarStatusCards();
        atualizarAgendaStatus();
        salvarLista();
    })



    function mostrarConclusao(){
        const container = document.createElement("div");
        const icon = document.createElement("i");
        const message = document.createElement("p");

      

        message.textContent = "Tarefa Concluída!";
        icon.classList.add("fa-solid", "fa-square-check");
        container.classList.add("conclusionContainer");
        
        container.appendChild(message);
        container.appendChild(icon);
        article.appendChild(container);


        // Esse método remove todos os elementos filhos atuais do article e coloca os recebidos como argumento.
        article.replaceChildren(titleN3, container, buttonEx);
    }

    // Finalizar tarefa
    buttonConcluir.addEventListener("click", () =>{
        subtarefa.status = "Concluídas";
        
        atualizarStatusCards();
        atualizarAgendaStatus();
        mostrarConclusao();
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
        atualizarAgendaStatus();
        salvarLista();
    })


    // Validação dos status e, consequentemente, de sua estrutura 
    if( subtarefa.status === "Concluídas"){
        mostrarConclusao();
    }else{
        // O método append permite adicionar vários filhos de uma vez. Isso equivale ao appendchild
        article.append(
            titleN3,
            status,
            prioridade,
           containerbuttons
        );
    }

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
    atualizarAgendaStatus();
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