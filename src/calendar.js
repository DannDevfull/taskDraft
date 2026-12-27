const calendar = document.querySelector(".calendar1");
const date = document.querySelector(".date");
const diasContainer = document.querySelector(".dias");
const prev = document.querySelector(".prev");
const next = document.querySelector(".next");
const todayBtn = document.querySelector(".today-btn");
const gotoBtn = document.querySelector(".goto-btn");
const dateInput = document.querySelector(".date-input");

// Mensagem de aviso inline para data inválida no campo "Ir para"
const avisoCalendario = document.createElement("p");
avisoCalendario.className = "aviso-inline";
avisoCalendario.setAttribute("role", "status");
avisoCalendario.hidden = true;
calendar.appendChild(avisoCalendario);

function mostrarAvisoCalendario(mensagem){
    avisoCalendario.textContent = mensagem;
    avisoCalendario.hidden = !mensagem;
}

let today = new Date();
let activeDay;
let month = today.getMonth();
let year = today.getFullYear();

// Lê o ID da tarefa aberta na URL (ex.: tarefas.html?id=123)
const paramsCalendario = new URLSearchParams(window.location.search);
const idTarefaCalendario = Number(paramsCalendario.get("id"));

// Busca no localStorage a tarefa que corresponde ao ID da URL
function buscarTarefaAtual(){
    const dados = localStorage.getItem("ListaTarefas");
    const lista = dados ? JSON.parse(dados) : [];
    return lista.find((item) => item.id === idTarefaCalendario);
}

// Busca as subtarefas salvas da tarefa atual
function buscarSubtarefas(){
    const tarefa = buscarTarefaAtual();
    if(!tarefa || !tarefa.subtarefas){
        return [];
    }
    return tarefa.subtarefas;
}

// Guarda as subtarefas em memória para manter os dias marcados ao trocar de mês
let listaSubtarefas = buscarSubtarefas();

// Mostra a seção #agenda-tarefa se a tarefa existir (antes o FullCalendar fazia isso)
const secaoAgenda = document.querySelector("#agenda-tarefa");
if(secaoAgenda && buscarTarefaAtual()){
    secaoAgenda.hidden = false;
}

// Recebe ano, mês (0 a 11) e dia e devolve o texto no formato "YYYY-MM-DD" (igual ao input date)
function montarDataISO(ano, mes, dia){
    const mesTexto = String(mes + 1).padStart(2, "0");
    const diaTexto = String(dia).padStart(2, "0");
    return `${ano}-${mesTexto}-${diaTexto}`;
}

// Devolve todas as subtarefas não concluídas que têm prazo nessa data
function buscarPrazosDoDia(dataISO){
    const encontradas = [];
    for(const subtarefa of listaSubtarefas){
        if(subtarefa.data === dataISO && subtarefa.status !== "Concluídas"){
            encontradas.push(subtarefa.texto);
        }
    }
    return encontradas;
}

const months = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
];

// Função para adicionar dias
function initCalendar(){
    // Para obter os dias do mês anterior, todos os dias do mês atual e os dias restantes do mês seguinte
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevLastDay = new Date(year, month, 0);
    const prevDay = prevLastDay.getDate();
    const lastDate = lastDay.getDate();
    const day = firstDay.getDay();
    const nextDays = 7 - lastDay.getDay() - 1;

    // Atualizar a data de cima do calendário
    date.innerHTML = months[month] + " " + year;


    // Adicionando dias
    let days = "";

    // Dia do mês anterior
    for(let x = day; x > 0; x--){
        days += `<div class="day prev-date">${prevDay - x + 1}</div>`;
    }

    // Dia do mês atual
    for(let contadora = 1; contadora <= lastDate; contadora++){
        // Monta a data do quadrado no formato "YYYY-MM-DD" para comparar com a data da tarefa
        const dataISO = montarDataISO(year, month, contadora);
        // Verifica se existe alguma tarefa não concluída com término nesse dia
        const temPrazo = buscarPrazosDoDia(dataISO).length > 0;
        // Se tiver prazo, adiciona a classe "event" (que já tem a barrinha roxa no CSS)
        const classeEvento = temPrazo ? " event" : "";

        // se o dia for hoje, adicione a classe "today"
        if(contadora === new Date().getDate() 
            && year === new Date().getFullYear() 
            && month === new Date().getMonth()){
            days += `<div class="day today${classeEvento}" data-date="${dataISO}">${contadora}</div>`;
        }else{
            // Adicionando o restante como está
            days += `<div class="day${classeEvento}" data-date="${dataISO}">${contadora}</div>`;
        }
    }
        
    // Próximos dias do Mês
    for(let ProxDias = 1; ProxDias <= nextDays; ProxDias++){
        days += `<div class="day next-date">${ProxDias}</div>`;
    }

    diasContainer.innerHTML = days;

    // Coloca o nome das tarefas no atributo title (aparece ao passar o mouse sobre o dia)
    const diasComEvento = diasContainer.querySelectorAll(".day.event");
    for(const elementoDia of diasComEvento){
        const nomes = buscarPrazosDoDia(elementoDia.dataset.date);
        elementoDia.title = "Prazo: " + nomes.join(", ");
    }
}

// Função chamada pelo tarefasPage.js sempre que uma tarefa é criada, alterada, concluída ou excluída
function atualizarCalendario(subtarefasAtualizadas){
    listaSubtarefas = subtarefasAtualizadas || [];
    initCalendar();
}

// Leva o calendário automaticamente para o mês e ano de uma data "YYYY-MM-DD"
function irParaDataCalendario(dataISO){
    if(!dataISO){
        return;
    }
    const partes = dataISO.split("-");
    if(partes.length !== 3){
        return;
    }
    year = Number(partes[0]);
    month = Number(partes[1]) - 1;
}

initCalendar();


// Mês anterior
function prevMonth(){
    month--;
    if(month < 0){
        month = 11;
        year--;
    }
    initCalendar();
}

// Mês posterior

function nextMonth(){
    month++
    if(month > 11){
        month = 0;
        year++;
    }
    initCalendar();
}

// Adicionando o addEventListenner em Prev e Next
prev.addEventListener("click", () =>{
    prevMonth();
});
next.addEventListener("click", () =>{
    nextMonth();
});


// Adicionado a funcionalidade de ver o dia atual e marcar um dia
todayBtn.addEventListener("click", () =>{
    today = new Date();
    month = today.getMonth();
    year = today.getFullYear();
    initCalendar();
});

dateInput.addEventListener("input", (event) =>{
    mostrarAvisoCalendario("");
    // Permita apenas números; remova qualquer outra coisa.
    dateInput.value = dateInput.value.replace(/[^0-9/]/g, "");

    if(dateInput.value.length === 2){
        dateInput.value += "/";
    }

    if(dateInput.value.length > 7){
        dateInput.value = dateInput.value.slice(0, 7);
    }

    // Quando o Backspace for pressionado isso acontece
    if(Event.dateInput === "deleteContentBackward"){
        if(dateInput.value.length === 3){
            dateInput.value = dateInput.value.slice(0, 2);
        }
    } 
});

gotoBtn.addEventListener("click", () =>{
    gotoDate();
})

function gotoDate(){
    // Validações de data
    const dateArray = dateInput.value.split("/");
    if(dateArray.length === 2){
        if(dateArray[0] > 0 && dateArray[0] < 13 && dateArray[1].length === 4){
            month = dateArray[0] - 1;
            // Converte o ano para número para continuar comparando corretamente com o ano atual
            year = Number(dateArray[1]);
            mostrarAvisoCalendario("");
            initCalendar();
            return;
        }
    }

    // Se a data for inválida
    mostrarAvisoCalendario("Data inválida! Use o formato mm/aaaa.");
}