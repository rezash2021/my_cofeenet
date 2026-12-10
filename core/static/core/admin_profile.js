document.addEventListener("DOMContentLoaded",function(){
    const filterButtons = document.querySelectorAll(".order-filter");
    const orderCards = document.querySelectorAll("[data-order-status]");
    const messagesButton = document.querySelectorAll(".toggle-messages-btn")
    const emptyMessage = document.getElementById("empty-filter-message");
    const detailMessage = document.querySelectorAll(".message-detail-text");
    const messageForm = document.querySelectorAll(".send-message-form");

    

    filterButtons.forEach(function(button){
        button.addEventListener("click",function(){
            const selectedStatus = this.dataset.filter;
            filterButtons.forEach(function(item){
                item.classList.remove("bg-indigo-600","text-white","shadow-sm","shadow-indigo-200","hover:bg-indigo-700");
                item.classList.add("bg-slate-50","text-slate-600","hover:bg-indigo-50","hover:text-indigo-700");
            });
            this.classList.remove("bg-slate-50","text-slate-600","hover:bg-indigo-50","hover:text-indigo-700");
            this.classList.add("bg-indigo-600","text-white","shadow-sm","shadow-indigo-200","hover:bg-indigo-700");

            let visibleOrders = 0;

            orderCards.forEach(function(card){
                 const orderStatus = card.dataset.orderStatus;
                 const maches = selectedStatus === "all" || selectedStatus === orderStatus;
                 card.hidden = !maches; 

                 if(maches){
                    visibleOrders++;
                 }
            });
            emptyMessage.hidden = visibleOrders > 0;
        });
    });

    detailMessage.forEach(function(button){
        button.addEventListener("click",function(){
            const buttonId = button.dataset.detailId;
            const detailPanel = document.getElementById(`messages-detail-${buttonId}`);
            const buttonText = document.getElementById(`button-text-${buttonId}`);
            const firstIcon = document.getElementById(`first-icon-${buttonId}`);
            const secondIcon = document.getElementById(`second-icon-${buttonId}`);

            
 
            const isHidden = detailPanel.hidden;

            detailPanel.hidden = !isHidden;

            buttonText.textContent = isHidden
              ? "بستن جزئیات"
              : "جزئیات درخواست";
            firstIcon.style.display = isHidden ? "none" : "block";
            secondIcon.style.display = isHidden ? "block" : "none";
            button.setAttribute("aria-expanded",String(!detailPanel.hidden));
        });
    });

    messagesButton.forEach(function(button){
        button.addEventListener("click",function(){
           const orderId = button.dataset.orderId;
           const  messagesList = document.getElementById(`messages-list-${orderId}`);
           const messagesPanel = document.getElementById(`messages-panel-${orderId}`);

           if(!messagesPanel || !messagesList){
            return;
           }

           const ishidden = messagesPanel.hidden;
           messagesPanel.hidden = !ishidden;
           
           button.setAttribute("aria-expanded",String(ishidden));

           const readUrl = messagesList.dataset.readMessagesUrl;
           const messageForm = document.getElementById(`send-message-form-${orderId}`);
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
           const adminId = messagesList.dataset.adminId;
           const userId = messagesList.dataset.userId;
           const messageUser = messagesList.dataset.userName;
           const adminName = messagesList.dataset.adminName;

           fetch(url).then(response=>{
            if(!response.ok){
                throw new Error(`Http Response : ${response.status}`);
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
                if (adminId === String(message.sender_id)){
                   messageBox.classList.add("bg-slate-200","self-start");
                   messageBox.classList.remove("bg-indigo-200","self-end");
                   isRead.classList.remove("hidden");
                }else{
                   messageBox.classList.remove("bg-slate-200","self-start");
                   messageBox.classList.add("bg-indigo-200","self-end");
                   isRead.classList.add("hidden");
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
                if(String(message.sender_id) === String(adminId)){
                    sender.textContent = adminName;
                    if(message.is_read){
                        isRead.textContent = "✓✓";
                        isRead.classList.add("text-emerald-500");
                        isRead.classList.remove("text-slate-500");
                    }else{
                        isRead.textContent = "✓";
                        isRead.classList.remove("text-emerald-500");
                        isRead.classList.add("text-slate-500");
                    }
                }else{
                    sender.textContent = messageUser;
                }
                messageContentBox.append(sender,messageContent);
                messageDateTimeBox.append(messageDate,messageTime);
                messageProperties.append(messageDateTimeBox,isRead);
                messageBox.append(messageContentBox,messageProperties);
                messagesList.appendChild(messageBox);
            });
           }).catch(error =>{
            console.error("error : ",error);
           });
        });
    });
    messageForm.forEach(function(form){
        form.addEventListener("submit",function(event){
            const csrfToken = form.querySelector("input[name='csrfmiddlewaretoken']").value;
            event.preventDefault();

            const orderId = form.dataset.orderId;
            const messageInput = document.getElementById(`message-input-${orderId}`);
            const messagesList = document.getElementById(`messages-list-${orderId}`);

            if(!messageInput){
                return;
            }
            const messageText = messageInput.value.trim();
            if(messageText == ""){
                alert("لطفا متن پیام را وارد کنید");
                return;
            }
            const url = form.dataset.sendUrl;
            const adminId = messagesList.dataset.adminId;
            const userId = messagesList.dataset.userId;
            const adminName = messagesList.dataset.adminName;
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
            }).then(async response =>{
                data = await response.json();
                if (!response.ok){
                    throw new Error(data.error || `HTTP Error : ${response.status}`);
                }
                return data;
            }).then(data =>{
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
                isRead.classList.add("hidden");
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
                if (String(data.sender_id) === String(adminId)) {
                  sender.textContent = adminName;
                  isRead.classList.remove("hidden");
                  isRead.textContent = "✓";
                } else {
                  sender.textContent = userName;
                  isRead.classList.add("hidden");
                }
                
                messageContentBox.append(sender,messageContent);
                messageDateTimeBox.append(messageDate,messageTime);
                messageProperties.append(messageDateTimeBox,isRead);
                messageBox.append(messageContentBox,messageProperties);
                messagesList.appendChild(messageBox);
                messageInput.value = "";    
            }).catch(error=>{
                alert(error.message);
            });
        });
    });
});