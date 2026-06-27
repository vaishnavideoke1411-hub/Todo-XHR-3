const cl = console.log;

const todoForm = document.getElementById('todoForm')
const title = document.getElementById('title')
const completed = document.getElementById('completed')
const userId = document.getElementById('userId')
const AddTodoBtn = document.getElementById('AddTodoBtn')
const UpdateTodoBtn = document.getElementById('UpdateTodoBtn')
const todosContainer = document.getElementById('todosContainer')
const spinner = document.getElementById('spinner')


let todosArr = []

let BASE_URL = 'https://jsonplaceholder.typicode.com'


function snackbar(msg,icon){
    swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}

function completedstatus(res){
    if(res.toString() == 'true'){
        return 'Completed'

    }else{
        return 'Pending'
    }
}

function fetchTodos(){
    
    let Post_url = `${BASE_URL}/todos`

    let xhr = new XMLHttpRequest()

    xhr.open('GET' , Post_url)
    xhr.send(null)

    xhr.onload = function(){
        if (xhr.status >=200 && xhr.status <=299) {
            let res = JSON.parse(xhr.response)
            todosArr = res.reverse()

            onCreateTodos(todosArr)


        }else{
            snackbar(`Something Went Wrong` , `error`)
        }
    }
}
fetchTodos()

function onCreateTodos(arr){
    let result = ''

    arr.forEach((ele ,i) => {
        result += `
            <tr id="${ele.id}">
                <td>${arr.length-i}</td>
                <td>${ele.title}</td>
                <td>${ele.userId}</td>
                <td>${completedstatus(ele.completed)}</td>
                <td><i type = 'button' class="fa-regular fa-pen-to-square fa-2x text-info" onclick='onEdit(this)'</td>
                <td><i type = 'button' class="fa-solid fa-trash fa-2x text-danger " onclick='onRemove(this)'</td>

            </tr> 
        `
    });

    todosContainer.innerHTML = result
}


function onSubmitTodos(eve){
    spinner.classList.remove('d-none')

    eve.preventDefault()

    let newtodo_Obj = {
        userId : userId.value,
        title : title.value ,
        completed : completed.value

    }

    let Post_url = `${BASE_URL}/todos`
    

    todosArr.unshift(newtodo_Obj)
    let xhr = new XMLHttpRequest()
    xhr.open('POST' , Post_url)
    xhr.send(JSON.stringify(newtodo_Obj))

    xhr.onload = function(){
        if (xhr.status >= 200 && xhr.status <=299) {
            let res = JSON.parse(xhr.response)

            let tr = document.createElement('tr')
            tr.id = res.id

            tr.innerHTML = `
                
                    <td>${todosArr.length}</td>
                    <td>${newtodo_Obj.title}</td>
                    <td>${newtodo_Obj.userId}</td>
                    <td>${completedstatus(newtodo_Obj.completed)}</td>
                    <td><i type = 'button' class="fa-regular fa-pen-to-square fa-2x text-info" onclick='onEdit(this)'</td>
                    <td><i type = 'button' class="fa-solid fa-trash fa-2x text-danger " onclick='onRemove(this)'</td>

            `

            todosContainer.prepend(tr)
            todoForm.reset()

            snackbar(`The New Todos ${newtodo_Obj.title} Is Created Successfully...! ` , `success`)
            spinner.classList.add('d-none')

        }
        else{
            snackbar(`Something Went Wrong While Adding ${newtodo_Obj}` , `error`)
        }
    }
}

function onEdit(ele){
    spinner.classList.remove('d-none')

    let Edit_Id = ele.closest('tr').id

    localStorage.setItem('EditId' , Edit_Id)

    let xhr = new XMLHttpRequest()

    let Edit_url = `${BASE_URL}/todos/${Edit_Id}`

    xhr.open('GET' , Edit_url)
    xhr.send(null)

    xhr.onload = function(){
        if (xhr.status >= 200 && xhr.status <=299) {
            let res = JSON.parse(xhr.response)

            title.value = res.title
            userId.value = res.userId
            completed.value = res.completed

            AddTodoBtn.classList.add('d-none')
            UpdateTodoBtn.classList.remove('d-none')

            todoForm.scrollIntoView({
                behavior : 'smooth',
                block : 'start'
            });

        } 

        spinner.classList.add('d-none')
    }
}


function onUpdateTodos(){
    spinner.classList.remove('d-none')

    let Update_Id = localStorage.getItem('EditId')
    let Update_url = `${BASE_URL}/todos/${Update_Id}`

    let Update_Obj = {
        title : title.value,
        userId : userId.value,
        completed : completed.value
    }

    let xhr = new XMLHttpRequest()

    xhr.open('PUT' , Update_url)
    xhr.send(JSON.stringify(Update_Obj))

    xhr.onload = function(){
        if (xhr.status >= 200 && xhr.status <=299) {
            let tr = document.getElementById(Update_Id).children

            tr[1].innerText = Update_Obj.title
            tr[2].innerText = Update_Obj.userId
            tr[3].innerText = completedstatus(Update_Obj.completed)

            todoForm.reset()

            AddTodoBtn.classList.remove('d-none')
            UpdateTodoBtn.classList.add('d-none')

            snackbar(`The Updated Id ${Update_Id} IS Updated Successfully...!` , `success`)

            let row = document.getElementById(Update_Id)

            row.scrollIntoView({
                behavior : 'smooth',
                block : 'start'
            });

            row.classList.add('highlight')

            setTimeout(() => {
                row.classList.remove('highlight')
            }, 4000);

            spinner.classList.add('d-none')
            

        } else {
              snackbar(`Something went wrong while updating ${Update_Id}` , `error`)
    spinner.classList.add('d-none')
}
            
        }
    }



function onRemove(ele){
    Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
        }).then((result) => {
        if (result.isConfirmed) {
            spinner.classList.remove('d-none')
            let REMOVE_ID=ele.closest('tr').id
            let REMOVE_URL=`${BASE_URL}/todos/${REMOVE_ID}`
            let xhr=new XMLHttpRequest()
            xhr.open('DELETE',REMOVE_URL)
            xhr.send(null)
            xhr.onload=function(){
                if(xhr.status>=200 && xhr.status<=299){
                 document.getElementById(REMOVE_ID).remove()
                 todosArr.shift()
                    let alltr = document.querySelectorAll('#todosContainer tr')
                    alltr.forEach((ele,i) =>{
                        ele.firstElementChild.innerHTML = todosArr.length -i
                    })


                snackbar(`${REMOVE_ID} Deleted Successfully..`,'success')

                }else{
            
                snackbar(`Something Went Wrong While Removing ${REMOVE_ID} with ID ` , `error`)
                }
                spinner.classList.add('d-none')
            }
        }
    });
}
todoForm.addEventListener('submit', onSubmitTodos);

UpdateTodoBtn.addEventListener('click', onUpdateTodos);