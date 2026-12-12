const $ = (id) => document.getElementById(id);
const modal = $('authModal');
let toastTimer;
function showToast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600)}
function openModal(mode='login',role='Student'){
 $('loginPanel').hidden=mode!=='login';$('signupPanel').hidden=mode!=='signup';$('role').value=role;
 modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
 const active=mode==='login'?'loginPanel':'signupPanel';$(active).classList.remove('form-enter');void $(active).offsetWidth;$(active).classList.add('form-enter');
 setTimeout(()=>{const field=mode==='login'?'email':'fullName';$(field).focus()},180);
}
function closeModal(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow=''}
document.querySelectorAll('[data-open]').forEach(btn=>btn.addEventListener('click',()=>openModal(btn.dataset.open)));
document.querySelectorAll('[data-role]').forEach(btn=>btn.addEventListener('click',()=>openModal('login',btn.dataset.role)));
document.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click',closeModal));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
$('toSignup').addEventListener('click',()=>openModal('signup'));
$('toLogin').addEventListener('click',()=>openModal('login'));
$('togglePassword').addEventListener('click',()=>{const field=$('password');field.type=field.type==='password'?'text':'password';$('togglePassword').setAttribute('aria-label',field.type==='password'?'Show password':'Hide password')});
$('loginSubmit').addEventListener('click',()=>{const email=$('email').value.trim(),password=$('password').value;if(!email||!password){showToast('Please enter your email/mobile and password.');return}const role=$('role').value;$('welcomeTitle').textContent=`Welcome, ${role}!`;$('dashboard').classList.add('show');closeModal();$('dashboard').scrollIntoView({behavior:'smooth'});showToast('Demo portal opened. No account was authenticated.')});
$('nextSignup').addEventListener('click',()=>{if(!$('fullName').value.trim()){showToast('Please enter your full name.');$('fullName').focus();return}$('signupStep1').hidden=true;$('signupStep2').hidden=false;document.querySelectorAll('.step-track i').forEach((i,n)=>i.classList.toggle('active',n<2));$('signupStep2').classList.remove('form-enter');void $('signupStep2').offsetWidth;$('signupStep2').classList.add('form-enter')});
$('backSignup').addEventListener('click',()=>{$('signupStep2').hidden=true;$('signupStep1').hidden=false;document.querySelectorAll('.step-track i').forEach((i,n)=>i.classList.toggle('active',n===0))});
$('newPassword').addEventListener('input',e=>{const p=e.target.value;let score=0;if(p.length>=8)score++;if(/[A-Z]/.test(p)&&/[a-z]/.test(p))score++;if(/[0-9]/.test(p))score++;if(/[^A-Za-z0-9]/.test(p))score++;const bar=$('strengthBar');bar.style.width=(score*25)+'%';bar.style.background=score<2?'#e4a54c':score<4?'#55baff':'#48d6a0';$('strengthText').textContent=!p?'Password strength':['Weak','Fair','Good','Strong'][Math.max(0,score-1)]});
$('finishSignup').addEventListener('click',()=>{const mobile=$('newMobile').value.trim(),password=$('newPassword').value;if(!mobile||password.length<8){showToast('Enter a mobile number and password of at least 8 characters.');return}showToast(`Demo registration prepared for ${$('fullName').value.trim()}. No data was saved.`);openModal('login',$('newRole').value)});
$('logout').addEventListener('click',()=>{$('dashboard').classList.remove('show');$('home').scrollIntoView({behavior:'smooth'});showToast('You have left the demo dashboard.')});
document.querySelectorAll('[data-demo]').forEach(btn=>btn.addEventListener('click',()=>showToast(`${btn.dataset.demo}: sample feature preview only.`)));
// Click ripple for buttons; all controls get a tactile visual response.
document.addEventListener('click',e=>{const btn=e.target.closest('button');if(!btn)return;const rect=btn.getBoundingClientRect(),r=document.createElement('span');r.className='ripple';const size=Math.max(rect.width,rect.height)*.35;r.style.width=r.style.height=size+'px';r.style.left=(e.clientX-rect.left-size/2)+'px';r.style.top=(e.clientY-rect.top-size/2)+'px';btn.appendChild(r);setTimeout(()=>r.remove(),700)});
