// Lógica de sesión y formularios (solo con fines didácticos: los datos quedan en el navegador)
const CLAVE_USUARIOS = 'usuarios_lingua';
const getUsuarios = () => JSON.parse(localStorage.getItem(CLAVE_USUARIOS) || '[]');
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function actualizarSesion() {
  const u = sessionStorage.getItem('sesion');
  document.querySelectorAll('.solo-sesion').forEach(e => e.classList.toggle('d-none', !u));
  document.querySelectorAll('.sin-sesion').forEach(e => e.classList.toggle('d-none', !!u));
  const panel = document.getElementById('panel');
  if (!panel) return;
  panel.classList.toggle('d-none', !u);
  const cuerpo = document.getElementById('tablaRegistrados');
  if (cuerpo && u) {
    cuerpo.innerHTML = getUsuarios().map(x => `<tr><td>${esc(x.nombre)}</td><td>${esc(x.documento)}</td><td>${esc(x.correo)}</td><td>${esc(x.usuario)}</td></tr>`).join('')
      || '<tr><td colspan="4" class="text-center text-muted">Todavía no hay usuarios registrados.</td></tr>';
  }
}

document.getElementById('formLogin')?.addEventListener('submit', e => {
  e.preventDefault();
  const u = loginUsuario.value.trim(), c = loginClave.value;
  const valido = (u === 'admin' && c === '1234') || getUsuarios().some(x => x.usuario === u && x.clave === c);
  document.getElementById('errorLogin').classList.toggle('d-none', valido);
  if (!valido) return;
  sessionStorage.setItem('sesion', u);
  if (document.getElementById('panel')) {
    bootstrap.Modal.getInstance(document.getElementById('modalLogin')).hide();
    actualizarSesion();
    document.getElementById('panel').scrollIntoView();
  } else {
    location.href = 'index.html#panel';
  }
});

document.getElementById('btnSalir')?.addEventListener('click', () => {
  sessionStorage.removeItem('sesion');
  location.href = 'index.html';
});

document.getElementById('formRegistro')?.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  f.confirmar.setCustomValidity(f.clave.value === f.confirmar.value ? '' : 'Las contraseñas no coinciden');
  f.classList.add('was-validated');
  if (!f.checkValidity()) return;
  const lista = getUsuarios();
  if (lista.some(x => x.usuario === f.usuario.value.trim())) {
    document.getElementById('msgRegistro').innerHTML = '<div class="alert alert-danger">Ese usuario ya existe. Elige otro.</div>';
    return;
  }
  lista.push({nombre: f.nombre.value.trim(), documento: f.documento.value.trim(), correo: f.correo.value.trim(), usuario: f.usuario.value.trim(), clave: f.clave.value});
  localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(lista));
  document.getElementById('msgRegistro').innerHTML = '<div class="alert alert-success">Usuario registrado. Ya puedes iniciar sesión.</div>';
  f.reset(); f.classList.remove('was-validated');
});
document.getElementById('confirmar')?.addEventListener('input', e => e.target.setCustomValidity(''));

document.getElementById('formContacto')?.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  f.classList.add('was-validated');
  if (!f.checkValidity()) return;
  document.getElementById('msgContacto').innerHTML = '<div class="alert alert-success">Mensaje enviado. Te responderemos pronto.</div>';
  f.reset(); f.classList.remove('was-validated');
});

actualizarSesion();
