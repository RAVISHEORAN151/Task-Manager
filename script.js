

// DARK MODE
const toggleBtn = document.querySelector("#theme-toggle");
toggleBtn?.addEventListener("change", (event) => {
    event.preventDefault();
    document.body.classList.toggle("dark-mode");
});

// CTRL+K
const searchBar = document.querySelector(".searchBar");
document.addEventListener("keydown", (event) => {
    if (event.ctrlKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchBar?.focus();
    }

});
const suggestions_menu = document.querySelector(".suggestions-menu");
const taskList = document.querySelector(".task-list");



class task {
    constructor(taskName, category, priority, date, Completed = false) {
        this.taskName = taskName;
        this.category = category;
        this.priority = priority;
        this.date = date;
        this.Completed = Completed;
    }

};


let tasks = [
    new task("Book Reading", "Personal", "Low", "2026-08-22", false),
    new task("Playing", "Personal", "Low", "2026-08-22", false),
    new task("Finish DBMS Assignment", "Work", "High", "2026-08-25", false),
    new task("Buy Groceries", "Shopping", "Medium", "2026-08-24", false),
    new task("Doctor Appointment", "Health", "High", "2026-08-20", true),
    new task("Gym Workout", "Health", "Low", "2026-08-26", false),
    new task("React UI Practice", "Work", "Medium", "2026-08-27", false),
    new task("Read a Book", "Personal", "Low", "2026-08-18", true),
    new task("Team Meeting", "Work", "High", "2026-08-24", false),
    new task("Pay Electricity Bill", "Personal", "High", "2026-08-23", false),
    new task("Tailwind CSS Layout", "Work", "Medium", "2026-08-19", true),
    new task("Buy Medicines", "Health", "High", "2026-08-22", false),
    new task("Birthday Party", "Personal", "Medium", "2026-08-30", false),
    new task("Shopping for Clothes", "Shopping", "Low", "2026-08-15", true),
    new task("Graph Cycle Detection", "Work", "High", "2026-08-28", false),
    new task("Meditation", "Health", "Low", "2026-08-24", false),
    new task("Movie Night", "Personal", "Low", "2026-08-29", false),
    new task("Weekly Grocery Shopping", "Shopping", "Medium", "2026-08-25", false),
    new task("Prepare for Exam", "Work", "High", "2026-08-31", false),
    new task("Morning Walk", "Health", "Low", "2026-08-21", true)
];




const storage = localStorage.getItem("tasks");
    if(storage){
        tasks = JSON.parse(storage);
    }

// edit btn task
function EditbtnTask(task, taskItem){
     taskItem.innerHTML = "";
    // task title
    let taskTitle = document.createElement("div");
    taskTitle.classList.add("task-title");

    let checkBox = document.createElement("input");
    checkBox.type = "checkbox";
    let titlespan = document.createElement("input");
    titlespan.value = task.taskName;
    
    titlespan.classList.add("toolbar-search");
    checkBox.classList.add("checkBoxStyle");

    taskTitle.appendChild(checkBox);
    taskTitle.appendChild(titlespan);

    // category tag
    let tagcategorytag = document.createElement("select");
    // tagcategorytag.classList.add("tag", "category-tag");
    tagcategorytag.innerHTML = `
                               <option value="">Select Category</option>
                                <option value="Work">Work</option>
                                <option value="Personal">Personal</option>
                                <option value="Shopping">Shopping</option>
                                <option value="Health">Health</option>
                               `;
    tagcategorytag.value = task.category;

    tagcategorytag.classList.add("toolbar-select");

    // priority tag
    let tagprioritytaghigh = document.createElement("select");
    // tagprioritytaghigh.classList.add("tag","priority-tag");
    tagprioritytaghigh.innerHTML = `
                               <option value="">Select Priority</option>
                               <option value="High">High</option>
                               <option value="Medium">Medium</option>
                               <option value="Low">Low</option>
                                `;
                                console.log(tagprioritytaghigh.value);
                                console.log(task.priority);
    tagprioritytaghigh.value = task.priority;
    tagprioritytaghigh.classList.add("toolbar-select");



    let taskDate = document.createElement("div");
    taskDate.classList.add("task-date");
    taskDate.innerHTML = `<i class="fa-solid fa-calendar"></i>`;
    let Datespan = document.createElement("input");
    Datespan.type = "date";
    Datespan.value = task.date;
    Datespan.classList.add("toolbar-search");
    taskDate.appendChild(Datespan);

    // task actions
    let taskActions = document.createElement("div");
    taskActions.classList.add("task-actions");

    // edit button
    let editbutton = document.createElement("button");
    editbutton.classList.add("icon-btn", "edit");
    editbutton.innerHTML = `<p>Save</p>`;

    // delete button
    let deletebutton = document.createElement("button");
    deletebutton.classList.add("icon-btn", "delete");
    deletebutton.innerHTML = `<i class="fa-regular fa-trash-can"></i>`;


    taskActions.appendChild(editbutton);
    taskActions.appendChild(deletebutton);


    taskItem.appendChild(taskTitle);
    taskItem.appendChild(tagcategorytag);
    taskItem.appendChild(tagprioritytaghigh);
    taskItem.appendChild(taskDate);
    taskItem.appendChild(taskActions);




    editbutton.addEventListener("click", () => {
        if (titlespan.value.trim() === "" || tagcategorytag.value === "" || tagprioritytaghigh.value === ""){
        alert("Please fill in Task Name, Category, and Priority before saving!");
        return; }

        task.taskName = titlespan.value;
        task.category = tagcategorytag.value;
        task.priority = tagprioritytaghigh.value;
        task.date = Datespan.value;
        task.Completed = checkBox.checked;
        localStorage.setItem("tasks", JSON.stringify(tasks));


        taskTitle.innerHTML = "";
        checkBox.checked = task.Completed;
        taskTitle.appendChild(checkBox);

        let titleSpan = document.createElement("span");
        titleSpan.textContent = titlespan.value;
        taskTitle.appendChild(titleSpan);

        let categorySpan = document.createElement("span");
        categorySpan.classList.add("tag", "category-tag");
        categorySpan.textContent = tagcategorytag.value;
        taskItem.replaceChild(categorySpan, tagcategorytag);

        let prioritySpan = document.createElement("span");
        prioritySpan.classList.add("tag", "priority-tag", task.priority.toLowerCase());
        prioritySpan.innerText = tagprioritytaghigh.value;
        taskItem.replaceChild(prioritySpan, tagprioritytaghigh);

        let DateSpan = document.createElement("span");
        let formattedDate = new Date(Datespan.value).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
        DateSpan.textContent = formattedDate;
        taskDate.replaceChild(DateSpan, Datespan);
        refreshAllCounts();

        editbutton.innerHTML = `<i class="fa-solid fa-pencil"></i>`;
        editbutton.addEventListener("click",(event)=>{
            EditbtnTask(task, taskItem);

        });
    });



}

let currentSearchName  = "";
let currentSearchCategory = "";
let currentSearchPriority = "";


function CreateTaskItem(task){
     let taskItem = document.createElement("div");
                    taskItem.classList.add("task-item");

                    // task title
                    let taskTitle = document.createElement("div");
                    taskTitle.classList.add("task-title");

                    let checkBox = document.createElement("input");
                    checkBox.type = "checkbox";
                    checkBox.checked = task.Completed;
                    checkBox.classList.add("checkBoxStyle");
                    checkBox.addEventListener("change",(event)=>{
                        task.Completed = checkBox.checked;
                        localStorage.setItem("tasks", JSON.stringify(tasks));
                        refreshAllCounts();
                    });

                    let titlespan = document.createElement("span");
                    titlespan.innerText = task.taskName;

                    taskTitle.appendChild(checkBox);
                    taskTitle.appendChild(titlespan);

                    // category tag
                    let tagcategorytag = document.createElement("span");
                    tagcategorytag.classList.add("tag", "category-tag");
                    tagcategorytag.innerText = task.category;

                    // priority tag
                    let tagprioritytaghigh = document.createElement("span");
                    tagprioritytaghigh.classList.add("tag", "priority-tag",
                        task.priority.toLowerCase());
                    tagprioritytaghigh.innerText = task.priority;


                    // task date
                    let taskDate = document.createElement("div");
                    taskDate.classList.add("task-date");
                    taskDate.innerHTML = `<i class="fa-solid fa-calendar"></i>`;
                    let Datespan = document.createElement("span");
                    let formattedDate = new Date(task.date).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric"
                    });
                    Datespan.innerText = formattedDate;
                    taskDate.appendChild(Datespan);

                    // task actions
                    let taskActions = document.createElement("div");
                    taskActions.classList.add("task-actions");

                    // edit button
                    let editbutton = document.createElement("button");
                    editbutton.classList.add("icon-btn", "edit");
                    editbutton.innerHTML = `<i class="fa-solid fa-pencil"></i>`;
                    editbutton.addEventListener("click",(event)=>{
                        
                        EditbtnTask(task, taskItem);
                    });

                    // delete button
                    let deletebutton = document.createElement("button");
                    deletebutton.classList.add("icon-btn", "delete");
                    deletebutton.innerHTML = `<i class="fa-regular fa-trash-can"></i>`;
                    deletebutton.addEventListener("click", () => {
                          tasks = tasks.filter(t => t !== task);
                          refreshAllCounts();
                          localStorage.setItem("tasks", JSON.stringify(tasks));
                          taskList.removeChild(taskItem);
                           });

                    

                   
                    taskActions.appendChild(editbutton);
                    taskActions.appendChild(deletebutton);


                    taskItem.appendChild(taskTitle);
                    taskItem.appendChild(tagcategorytag);
                    taskItem.appendChild(tagprioritytaghigh);
                    taskItem.appendChild(taskDate);
                    taskItem.appendChild(taskActions);

                    taskList.appendChild(taskItem);

                    
}


// search function
function filter(searchBarValue){
    tasks.forEach((task) => {
            if (
                task.taskName.toLowerCase().includes(searchBarValue) ||
                task.category.toLowerCase().includes(searchBarValue) ||
                task.priority.toLowerCase().includes(searchBarValue)
            ) {
                let suggestionItem = document.createElement("div");
                suggestionItem.classList.add("suggestions-item");
                suggestionItem.innerText = `${task.taskName}  ${task.category} ${task.priority}`;

                suggestions_menu.appendChild(suggestionItem);

                suggestionItem.addEventListener("mousedown", (event) => {
                    event.preventDefault();

                    // create task item 
                    taskList.innerHTML = "";

                    CreateTaskItem(task);
                   

                });
            }

        });
    }

function applyfilter(){
    taskList.innerHTML = "";
     tasks.forEach((task) => {
        // check search
            const matchesSearch =
                currentSearchName === ""||
                task.taskName.toLowerCase().includes(currentSearchName);
               
        // check category
             const matchesCategory = 
             currentSearchCategory === "" ||
             task.category.toLowerCase() === currentSearchCategory;  
        // check priority 

            const matchesPriority = 
            currentSearchPriority === "" ||
            task.priority.toLowerCase() === currentSearchPriority;
            
        if(matchesSearch && matchesCategory && matchesPriority){
            CreateTaskItem(task);
        }

});
}  
    



searchBar.addEventListener("keydown", (event) => {
   
    if (event.key === "Enter") {
        suggestions_menu.innerHTML = "";
        let searchBarValue = event.target.value.toLowerCase();

        filter(searchBarValue);
        

    }
});



const toolbarSearchInput = document.querySelector(".toolbar-search input");
toolbarSearchInput.addEventListener("keydown", (event) => {
       if (event.key === "Enter") {
        currentSearchName = event.target.value.trim().toLowerCase();
        currentSearchName;
        applyfilter();  
        
    }      
});

// edit the tasks
function EditTask(){
let taskItem = document.createElement("div");
    taskItem.classList.add("task-item");

    // task title
    let taskTitle = document.createElement("div");
    taskTitle.classList.add("task-title");

    let checkBox = document.createElement("input");
    checkBox.type = "checkbox";
    checkBox.classList.add("checkBoxStyle");


    let titlespan = document.createElement("input");
    titlespan.placeholder = "Enter task ";
    titlespan.classList.add("toolbar-search");

    taskTitle.appendChild(checkBox);
    taskTitle.appendChild(titlespan);

    // category tag
    let tagcategorytag = document.createElement("select");
    // tagcategorytag.classList.add("tag", "category-tag");
    tagcategorytag.innerHTML = `
                               <option value="">Select Category</option>
                                <option value="Work">Work</option>
                                <option value="Personal">Personal</option>
                                <option value="Shopping">Shopping</option>
                                <option value="Health">Health</option>
                               `;

    tagcategorytag.classList.add("toolbar-select");

    // priority tag
    let tagprioritytaghigh = document.createElement("select");
    // tagprioritytaghigh.classList.add("tag","priority-tag");
    tagprioritytaghigh.innerHTML = `
                               <option value="">Select Priority</option>
                               <option value="High">High</option>
                               <option value="Medium">Medium</option>
                               <option value="Low">Low</option>
                                `;
    tagprioritytaghigh.classList.add("toolbar-select");



    let taskDate = document.createElement("div");
    taskDate.classList.add("task-date");
    taskDate.innerHTML = `<i class="fa-solid fa-calendar"></i>`;
    let Datespan = document.createElement("input");
    Datespan.type = "date";
    Datespan.classList.add("toolbar-search");
    taskDate.appendChild(Datespan);

    // task actions
    let taskActions = document.createElement("div");
    taskActions.classList.add("task-actions");

    // edit button
    let editbutton = document.createElement("button");
    editbutton.classList.add("icon-btn", "edit");
    editbutton.innerHTML = `<p>Save</p>`;

    // delete button
    let deletebutton = document.createElement("button");
    deletebutton.classList.add("icon-btn", "delete");
    deletebutton.innerHTML = `<i class="fa-regular fa-trash-can"></i>`;


    taskActions.appendChild(editbutton);
    taskActions.appendChild(deletebutton);


    taskItem.appendChild(taskTitle);
    taskItem.appendChild(tagcategorytag);
    taskItem.appendChild(tagprioritytaghigh);
    taskItem.appendChild(taskDate);
    taskItem.appendChild(taskActions);




    editbutton.addEventListener("click", () => {
        let t = new task(titlespan.value, tagcategorytag.value, tagprioritytaghigh.value, Datespan.value, checkBox.checked);

        if (t.taskName === "" || t.category === "" || t.priority === "") {
        alert("Please fill in Task Name, Category, and Priority before saving!");
        return; }
    
        tasks.push(t);
        localStorage.setItem("tasks", JSON.stringify(tasks));


        taskTitle.innerHTML = "";
        checkBox.checked = t.Completed;
        taskTitle.appendChild(checkBox);

        let titleSpan = document.createElement("span");
        titleSpan.textContent = t.taskName;
        taskTitle.appendChild(titleSpan);

        let categorySpan = document.createElement("span");
        categorySpan.classList.add("tag", "category-tag");
        categorySpan.textContent = t.category;
        taskItem.replaceChild(categorySpan, tagcategorytag);

        let prioritySpan = document.createElement("span");
        prioritySpan.classList.add("tag", "priority-tag", t.priority.toLowerCase());
        prioritySpan.innerText = t.priority;
        taskItem.replaceChild(prioritySpan, tagprioritytaghigh);

        let DateSpan = document.createElement("span");
        let formattedDate = new Date(t.date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
        DateSpan.textContent = formattedDate;
        refreshAllCounts();
        taskDate.replaceChild(DateSpan, Datespan);

        editbutton.innerHTML = `<i class="fa-solid fa-pencil"></i>`;
    });



    taskList.appendChild(taskItem);

}


// add button
const btnPrimary = document.querySelector(".btn-primary");
btnPrimary.addEventListener("click", (event) => {

    event.preventDefault();

    EditTask();

});

// category filter
const toolbarSelects = document.querySelectorAll(".toolbar-select select");
toolbarSelects.forEach((toolbarSelect)=>{
   
    toolbarSelect.addEventListener("change",(event)=>{
    let searchBarValue = toolbarSelect.value.trim().toLowerCase();
    if (searchBarValue === "all categories" || searchBarValue === "all priority") {
            searchBarValue = "";
        }
    if(toolbarSelect.innerHTML.includes("All Categories")){
        currentSearchCategory = searchBarValue;
    }else{
        currentSearchPriority = searchBarValue;
    }

    applyfilter();
   
});

});


function refreshAllCounts() {
    
    const TotalTasks = tasks.length;
    const CompletedTasks = tasks.filter(t => t.Completed === true).length;
    const PendingTasks = tasks.filter(t => t.Completed === false).length;

    const work = tasks.filter(t => t.category === "Work").length;
    const Personal  = tasks.filter(t => t.category === "Personal").length;
    const Shopping = tasks.filter(t => t.category === "Shopping").length;
    const health = tasks.filter(t => t.category === "Health").length;

    const high = tasks.filter(t => t.priority === "High").length;
    const medium = tasks.filter(t => t.priority === "Medium").length;
    const low = tasks.filter(t => t.priority === "Low").length;

    const filteritem = document.querySelectorAll(".filter-item");

    filteritem.forEach((item)=>{
        const text  = item.innerHTML;
        const countSpan = item.querySelector(".count");

    // categories
    if(text.includes("Work")){
        countSpan.textContent = work;
    }else if(text.includes("Personal")){
        countSpan.textContent = Personal;
    }else if(text.includes("Shopping")){
        countSpan.textContent = Shopping;
    }else if(text.includes("Health")){
        countSpan.textContent = health ;
    }
    // Priority
    else if(text.includes("High")){
        countSpan.textContent = high;
    }else if(text.includes("Medium")){
        countSpan.textContent = medium;
    }else if(text.includes("Low")){
        countSpan.textContent = low;
        // status
    }else if(text.includes("All")){
        countSpan.textContent = TotalTasks;
    }else if(text.includes("Pending")){
        countSpan.textContent = PendingTasks;
    }else if(text.includes("Completed")){
        countSpan.textContent = CompletedTasks;
    }

    document.querySelector(".stat-card.total .stat-value").textContent = TotalTasks;
    document.querySelector(".stat-card.pending .stat-value").textContent = PendingTasks;
    document.querySelector(".stat-card.completed .stat-value").textContent = CompletedTasks;
    document.querySelector(".stat-card.high-priority .stat-value").textContent = high;
    document.querySelector(".badge-number").textContent = PendingTasks;

});
}
tasks.forEach((task) => {
    CreateTaskItem(task);
});

refreshAllCounts();
const SortRows = document.querySelectorAll(".sort-row");

SortRows.forEach((sortRow)=>{
    if(sortRow.innerHTML.includes("Date")){
        const datesWise = sortRow.querySelector("select");
        datesWise.addEventListener("change",(event)=>{
            if(datesWise.value === ""){
                tasks.sort((a,b) => (new Date(b.date) - new Date(a.date)));
            }else{
                 tasks.sort((a,b) => (new Date(a.date) - new Date(b.date))); 
            }
            taskList.innerHTML = "";
            tasks.forEach((task)=>{
                CreateTaskItem(task);
            });
            refreshAllCounts();
        });

    }else{
        const Prioritywise = sortRow.querySelector("select");
        Prioritywise.addEventListener("change",(event)=>{
            const order = {
            High: 3,
            Medium: 2,
            Low: 1
            }
    
             if(Prioritywise.value === ""){
                tasks.sort((a,b) => order[b.priority] - order[a.priority]);
            }else{
                 tasks.sort((a,b) => order[a.priority] - order[b.priority]);
            }
            taskList.innerHTML = "";
            tasks.forEach((task)=>{
                CreateTaskItem(task);
            });

        });
    

    }
})
taskList.innerHTML = "";


refreshAllCounts();







