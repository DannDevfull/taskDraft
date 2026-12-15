// Um Service Worker é um script JavaScript que o navegador pode executar separadamente da página, reagindo a determinados eventos.
// self representa o ambiente global do Service Worker
// O "notificationclick" é um evento próprio das notificações criadas atráves do registro de um Service Worker
self.addEventListener("notificationclick", (event) => {
    
    // Representa a notificação na qual o usuário clicou, fechando-a como método close();
    event.notification.close();
})