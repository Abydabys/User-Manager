const userForm=document.getElementById('userForm');
const nameInput=document.getElementById('userName');
const emailInput=document.getElementById('userEmail');
const phoneInput=document.getElementById('userPhone');
const roleSelect=document.getElementById('userRole');
const submitBtn=document.getElementById('submitBtn');
const searchBox=document.getElementById('searchBox');
const usersBody=document.getElementById('usersBody');
const usersCount=document.getElementById('usersCount');
const emptyMsg=document.getElementById('emptyMsg');
const nameError=document.getElementById('nameError');
const emailError=document.getElementById('emailError');
const phoneError=document.getElementById('phoneError');
const sortNameBtn=document.getElementById('sortName');

let users=[];
let editingId=null;
let sortDir=1;

try{
    const raw=localStorage.getItem('users_db');
    users=raw?JSON.parse(raw):[];
}catch(e){users=[];}

const reEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const rePhone=/^\d{10,12}$/;
const reName=/^[a-zA-Zа-яА-ЯёЁ]{2,}$/;

function validate(input,re,errEl,msg){
    const val=input.value.trim();
    const ok=re.test(val);
    input.classList.toggle('valid',ok);
    input.classList.toggle('invalid',!ok&&val.length>0);
    errEl.textContent=!ok&&val.length>0?msg:'';
    return ok;
}

function checkForm(){
    const ok=reName.test(nameInput.value.trim())
        &&reEmail.test(emailInput.value.trim())
        &&rePhone.test(phoneInput.value.trim());
    submitBtn.disabled=!ok;
}

nameInput.addEventListener('input',()=>{
    validate(nameInput,reName,nameError,'Только буквы, минимум 2 символа');
    checkForm();
});

emailInput.addEventListener('input',()=>{
    validate(emailInput,reEmail,emailError,'Некорректный email');
    checkForm();
});

phoneInput.addEventListener('input',()=>{
    validate(phoneInput,rePhone,phoneError,'Только цифры, 10–12 символов');
    checkForm();
});

userForm.addEventListener('submit',function(e){
    e.preventDefault();
    const name=nameInput.value.trim();
    const email=emailInput.value.trim();
    const phone=phoneInput.value.trim();
    const role=roleSelect.value;

    if(editingId!==null){
        users=users.map(u=>u.id===editingId?{...u,name,email,phone,role}:u);
        editingId=null;
        submitBtn.textContent='Добавить пользователя';
        submitBtn.classList.remove('editing');
    }else{
        users.push({id:Date.now(),name,email,phone,role});
    }

    save();
    resetForm();
    render();
});

function resetForm(){
    nameInput.value='';
    emailInput.value='';
    phoneInput.value='';
    roleSelect.value='user';
    [nameInput,emailInput,phoneInput].forEach(i=>{
        i.classList.remove('valid','invalid');
    });
    nameError.textContent='';
    emailError.textContent='';
    phoneError.textContent='';
    submitBtn.disabled=true;
}

function save(){
    localStorage.setItem('users_db',JSON.stringify(users));
}

function render(){
    const q=searchBox.value.trim().toLowerCase();
    const filtered=users.filter(u=>
        u.name.toLowerCase().includes(q)||
        u.email.toLowerCase().includes(q)
    );

    usersBody.innerHTML='';
    usersCount.textContent=`${filtered.length} пользователей`;

    if(filtered.length===0){
        emptyMsg.classList.remove('hidden');
        return;
    }
    emptyMsg.classList.add('hidden');

    filtered.forEach(u=>{
        const tr=document.createElement('tr');
        tr.innerHTML=`
            <td>${escapeHTML(u.name)}</td>
            <td>${escapeHTML(u.email)}</td>
            <td>${escapeHTML(u.phone)}</td>
            <td><span class="role-badge role-${u.role}">${roleLabel(u.role)}</span></td>
            <td>
                <button class="btn-edit" data-id="${u.id}">✏️ Изменить</button>
                <button class="btn-delete" data-id="${u.id}">❌ Удалить</button>
            </td>
        `;
        usersBody.appendChild(tr);
    });
}

usersBody.addEventListener('click',function(e){
    const id=parseInt(e.target.dataset.id);
    if(isNaN(id))return;

    if(e.target.classList.contains('btn-delete')){
        users=users.filter(u=>u.id!==id);
        save();
        render();
    }

    if(e.target.classList.contains('btn-edit')){
        const u=users.find(u=>u.id===id);
        if(!u)return;
        nameInput.value=u.name;
        emailInput.value=u.email;
        phoneInput.value=u.phone;
        roleSelect.value=u.role;
        [nameInput,emailInput,phoneInput].forEach(i=>{
            i.classList.add('valid');
            i.classList.remove('invalid');
        });
        editingId=id;
        submitBtn.disabled=false;
        submitBtn.textContent='Сохранить изменения';
        submitBtn.classList.add('editing');
        nameInput.focus();
    }
});

searchBox.addEventListener('input',render);

sortNameBtn.addEventListener('click',()=>{
    sortDir*=-1;
    users.sort((a,b)=>a.name.localeCompare(b.name,'ru')*sortDir);
    sortNameBtn.querySelector('.sort-icon').textContent=sortDir===1?'↑':'↓';
    render();
});

function roleLabel(r){return{admin:'Админ',editor:'Редактор',user:'Пользователь'}[r]||r;}

function escapeHTML(str){
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

render();