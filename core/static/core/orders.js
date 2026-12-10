document.addEventListener("DOMContentLoaded", function () {
    const filterButtons = document.querySelectorAll(".order-filter");
    const orderCards = document.querySelectorAll("[data-order-status]");
    const emptyMessage = document.getElementById("empty-filter-message");
    const messagesButton = document.querySelectorAll(".toggle-messages-btn");
    const messageForm = document.querySelectorAll(".send-message-form");

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            const selectedStatus = this.dataset.filter;

            filterButtons.forEach(function (item) {
                item.classList.remove("bg-indigo-600", "text-white");
                item.classList.add(
                    "border",
                    "border-slate-200",
                    "bg-white",
                    "text-slate-600"
                );
            });

            this.classList.remove(
                "border",
                "border-slate-200",
                "bg-white",
                "text-slate-600"
            );

            this.classList.add("bg-indigo-600", "text-white");

            let visibleCount = 0;

            orderCards.forEach(function (card) {
                const orderStatus = card.dataset.orderStatus;

                const matches =
                    selectedStatus === "all" ||
                    orderStatus === selectedStatus;

                card.hidden = !matches;

                if(matches){
                    visibleCount++;
                }
            });
            emptyMessage.hidden = visibleCount > 0;
        });
    });
    

    messagesButton.forEach(function(button){
         button.addEventListener("click",function(){
              const buttonId = button.dataset.orderId;
              const messagesList = document.getElementById(`messages-list-${buttonId}`);
              const panel = document.getElementById(`messages-panel-${buttonId}`);
                         
              if(!panel){
               return;
              }

               panel.hidden = !panel.hidden;

               button.textContent = panel.hidden ? "مشاهده پیام ها" : "بستن پیام ها";

               button.setAttribute("aria-expanded",String(!panel.hidden));

               const readUrl = messagesList.dataset.readMessagesUrl;
               const messageForm = document.getElementById(`send-message-form-${buttonId}`);
               const csrfToken = messageForm.querySelector("input[name='csrfmiddlewaretoken']").value;
               fetch(readUrl,{
                 method:"POST",
                 headers:{
                     "Content-Type":"application/json",
                     "X-CSRFToken":csrfToken
                 },
                 body:JSON.stringify({})
                }).then(response=>{
                 if(!response.ok){
                     throw new Error(`HTTP Response : ${response.status}`);
                 }
                 return response.json()
                }).then(data=>{
                  console.log(data);
                })


               const url = messagesList.dataset.messagesUrl;
               const userName = messagesList.dataset.userName;
               fetch(url).then(response=>{
                  if(!response.ok){
                    throw new Error(`HTTP Error :${response.status}`);
                  }
                return response.json(); 
                 }).then(data=>{
                   messagesList.innerHTML = "";
                   data.messages.forEach(function(message){
                       const messageBox = document.createElement("div");
                       const messageContentBox = document.createElement("div");
                       const messageProperties = document.createElement("div");
                       const messageDateTimeBox = document.createElement("div");
                       const messageContent = document.createElement("h2");
                       const messageDate = document.createElement("p");
                       const messageTime = document.createElement("p");
                       const isRead = document.createElement("p");
                       const sender = document.createElement("h3");
                       messageBox.classList.add("w-fit","flex","flex-col","text-sm","gap-5","text-indigo-700","px-4","py-2","border","border-slate-200","rounded-xl");
                       messageContentBox.classList.add("px-4");
                       messageProperties.classList.add("flex","flex-row","mt-3","text-xs","justify-between");
                       isRead.classList.add("hidden");
                       messageDateTimeBox.classList.add("flex","flex-row","text-slate-500","gap-3");
                       messageContent.textContent = message.message;
                       const dateTime = new Date(message.created_at);
                       if (String(data.admin_id) === String(message.sender_id)){
                        messageBox.classList.remove("bg-slate-200","self-start");
                        messageBox.classList.add("bg-indigo-200","self-end");
                        isRead.classList.add("hidden");
                       }else{
                        messageBox.classList.add("bg-slate-200","self-start");
                        messageBox.classList.remove("bg-indigo-200","self-end");
                        isRead.classList.remove("hidden");
                       }
                       const persianDate = Intl.DateTimeFormat("fa-IR",{
                        calendar:"persian",
                        timeZone:"Asia/Tehran",
                        numberingSystem:"arabext",
                        year:"numeric",
                        month:"2-digit",
                        day:"2-digit"
                       }).format(dateTime);
                       const persianTime = Intl.DateTimeFormat("fa-IR",{
                        timeZone:"Asia/Tehran",
                        numberingSystem:"arabext",
                        hour:"2-digit",
                        minute:"2-digit",
                        hour12:false
                       }).format(dateTime);
                       messageDate.textContent = persianDate;
                       messageTime.textContent = persianTime;
                       if(String(message.sender_id) === String(data.admin_id)){
                        sender.textContent = data.admin_name;
                       }else{
                        sender.textContent = userName;
                        if(message.is_read){
                         isRead.textContent = "✓✓";
                         isRead.classList.add("text-emerald-500");
                         isRead.classList.remove("text-slate-500");
                        }else{
                         isRead.textContent = "✓";
                         isRead.classList.remove("text-emerald-500");
                         isRead.classList.add("text-slate-500");
                        }
                       }
                       messageContentBox.append(sender,messageContent);
                       messageDateTimeBox.append(messageDate,messageTime);
                       messageProperties.append(messageDateTimeBox,isRead);
                       messageBox.append(messageContentBox,messageProperties);
                       messagesList.appendChild(messageBox);
                  });
               }).catch(error => {
                console.error("error :",error);
              });
           });
     });
    messageForm.forEach(function(form){
        form.addEventListener("submit",function(event){
            const csrfToken = form.querySelector("input[name='csrfmiddlewaretoken']").value;
            event.preventDefault();

            const orderId = form.dataset.orderId;
            const inputMessage = document.getElementById(`message-input-${orderId}`);
            const messagesList = document.getElementById(`messages-list-${orderId}`);

            if (!inputMessage){
                return;
            }

            const messageText = inputMessage.value.trim();
            if(messageText == ""){
                alert("لطفا متن پیام را وارد کنید");
                return;
            }
            const url = form.dataset.sendUrl;
            const userName = messagesList.dataset.userName;
            fetch(url,{
                method:"POST",
                headers: {
                  "Content-Type": "application/json",
                  "X-CSRFToken": csrfToken
                 },
                body:JSON.stringify({
                    "message":messageText
                })
            }).then(async response=>{
                data = await response.json();
                if (!response.ok){
                    throw new Error(data.error || `HTTP Error : ${response.status}`);
                }
                return data;
            }).then(data=>{
                const messageBox = document.createElement("div");
                const messageContentBox = document.createElement("div");
                const messageProperties = document.createElement("div");
                const messageDateTimeBox = document.createElement("div");
                const messageContent = document.createElement("h2");
                const messageDate = document.createElement("p");
                const messageTime = document.createElement("p");
                const isRead = document.createElement("p");
                const sender = document.createElement("h3");
                messageBox.classList.add("w-fit","flex","flex-col","text-sm","gap-5","bg-slate-200","text-indigo-700","px-4","py-2","border","border-slate-200","rounded-xl");
                messageContentBox.classList.add("px-4");
                messageProperties.classList.add("flex","flex-row","mt-3","text-xs","justify-between");
                messageDateTimeBox.classList.add("flex","flex-row","text-slate-500","gap-3");
                messageContent.textContent = data.message;
                const dateTime = new Date(data.created_at);
                const persianDate = Intl.DateTimeFormat("fa-IR",{
                    calendar:"persian",
                    timeZone:"Asia/Tehran",
                    numberingSystem:"arabext",
                    year:"numeric",
                    month:"2-digit",
                    day:"2-digit"
                    }).format(dateTime);
                const persianTime = Intl.DateTimeFormat("fa-IR",{
                    timeZone:"Asia/Tehran",
                    numberingSystem:"arabext",
                    hour:"2-digit",
                    minute:"2-digit",
                    hour12:false
                    }).format(dateTime);
                messageDate.textContent = persianDate;
                messageTime.textContent = persianTime
                if(data.sender_id === data.admin_id){
                    sender.textContent = data.admin_name;
                }else{
                    sender.textContent = userName;
                    isRead.textContent = "✓";
                }
                messageContentBox.append(sender,messageContent);
                messageDateTimeBox.append(messageDate,messageTime);
                messageProperties.append(messageDateTimeBox,isRead);
                messageBox.append(messageContentBox,messageProperties);
                messagesList.appendChild(messageBox);
                inputMessage.value = "";
            }).catch(error=>{
                alert(error.message);
            });
        });         
    });
});
