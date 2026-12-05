const btn = document.querySelector('.btn');
const textRecebido = document.querySelector('#text');
const tasksArticle = document.querySelector('.tasks');
const buttonTheme = document.querySelector('.change-theme');


// Lendo o conteúdo salvo no LocalStorage
const dadosSalvos = localStorage.getItem("ListaTarefas");
let listaObjetos = [];



if(dadosSalvos == null){
    listaObjetos = [];
}else{
    listaObjetos = JSON.parse(dadosSalvos);
}



function renderizarTarefa(tarefa){
            
            const tagDiv = document.createElement('div');
            const subDiv = document.createElement("div");
            const tagAncora = document.createElement('span');
            const information = document.createElement("p");
            const buttonDelete = document.createElement('button');
            const text = tarefa.descricao;


            subDiv.classList.add("initTask")
            information.classList.add("p-info");

            if(tarefa.titulo == "Sem título"){
                 subDiv.textContent = "Clique aqui para editar esse campo";
            }else{
                subDiv.textContent = tarefa.titulo;
            }



            // O que vou carregar é a minha página com o id único da tarefa
            subDiv.setAttribute('data-url','tarefas.html?id='+ tarefa.id);
        

        

        
            subDiv.addEventListener('click', function(){
                subDiv.contentEditable = 'true';
                subDiv.focus();
                // focus coloca o curso piscando dentro dele

            });

            subDiv.addEventListener('dblclick', function() {
                
                if(subDiv.textContent == ""){
                    alert("Você ainda não digitou o nome de sua tarefa")
                    subDiv.contentEditable = "false"
                }else{
                    const url = this.getAttribute('data-url');
                    window.location.href = url;
                };
                
            });

                // click fora para sair do modo de edição
                subDiv.addEventListener('blur', function(){
                if(subDiv.textContent == ''){
                    alert('Por favor, dê um nome a sua tarefa!');
                    subDiv.contentEditable = 'true'
                }else{
                    subDiv.contentEditable = 'false';
                    tarefa.titulo = subDiv.textContent;
                    information.textContent += "Clique duas vezes para entrar na tarefa";
                    salvarTarefas();

                    console.log('Conteúdo pronto para navegação');

            }
        });

         
         // Deixando possivel deletar as tarefas
        
        buttonDelete.addEventListener('click', function(){
            tagDiv.remove();
            const indice = listaObjetos.findIndex((tarefaAtual) => {
                 return tarefaAtual.id === tarefa.id;
            });

            if( indice != -1){
                listaObjetos.splice(indice, 1);
            }else{
                console.log("Índice -1 encontrado!");
            }

            salvarTarefas();

        });


        buttonDelete.textContent = "Excluir";
        tagDiv.textContent += text;
        tagDiv.appendChild(subDiv);
        tagDiv.appendChild(buttonDelete);
        subDiv.appendChild(tagAncora);
        subDiv.appendChild(information);
        
        tasksArticle.appendChild(tagDiv);
}

// Estou chamando o "renderizarTarefa(tarefa)" para cada item do meu Array
// Afinal, a função acima que recebe como parâmetro o objeto só funciona para um único objeto. 
listaObjetos.forEach((tarefa) => {
    renderizarTarefa(tarefa);
})


btn.addEventListener('click', function(){

    if(textRecebido.value.trim() == ""){
        alert("Texto inválido ou Vazio. Por favor, verifique e tente novamente!");
    }else{

        const tarefas = {
            id: Date.now(),
            titulo: "Sem título",
            descricao: textRecebido.value,
        };

        listaObjetos.push(tarefas);
        salvarTarefas();



        // Chamando minha função que renderizará toda a lógica desta interface
        renderizarTarefa(tarefas);  //Esse argumento é o meu objeto acima
       


        // Depois que o programa executar essa série de passos, o valor do input recebe vazio novamente
        textRecebido.value = "";

    };
    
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
