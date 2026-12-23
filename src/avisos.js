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

    if(dias === 2 ) return "Vence em dois dias.";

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
        const subtarefas = tarefa.subtarefas ?? []; // Se chama Nullish Coalescing Operator Ou operador de coalescência nula 
        for(const subtarefa of subtarefas){
            const motivo = classificarPrazo(subtarefa, agora);
    
            if(motivo === null) continue; // Aqui nós temos outra instrução nativa do JS. Ela interrompe a repetição atual e avança para a próxima repetição do laço

            avisos.push({
                tarefasId: tarefa.id,
                subtarefaId: subtarefa.id,
                nome: nome,
                texto: subtarefa.texto,
                data: subtarefa.data,
                motivo: motivo,
            });
        }
    }

    avisos.sort((a, b) => { 
       return a.data.localeCompare(b.data); //LocaleCompare() é o método nativo que compara a ordem entre dois textos
    })

    return avisos;
}