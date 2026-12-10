
    // Conexión automática a Supabase (si está configurado en js/supabase-config.js)
    const supaCfg = window.ESGAJA_SUPABASE || {};
    const isSupabaseReady = Boolean(
      window.supabase &&
      supaCfg.url && !supaCfg.url.includes('TU_SUPABASE_URL') &&
      supaCfg.anonKey && !supaCfg.anonKey.includes('TU_SUPABASE_ANON_KEY')
    );
    const sb = isSupabaseReady ? window.supabase.createClient(supaCfg.url, supaCfg.anonKey) : null;

    async function uploadToSupabase(folder, dataUrl) {
      if (!sb || !dataUrl) return dataUrl || '';
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const { error } = await sb.storage.from('school-media').upload(filePath, blob, { contentType: 'image/jpeg' });
      if (error) throw error;
      const { data } = sb.storage.from('school-media').getPublicUrl(filePath);
      return data.publicUrl;
    }

    async function syncFromSupabase() {
      if (!sb) return;
      try {
        const { data: { session } } = await sb.auth.getSession();
        if (session) {
          const { data: prof } = await sb.from('admin_profiles').select('name, role, email').eq('user_id', session.user.id).single();
          if (prof) currentAdmin = prof;
        }
        const { data: nRows } = await sb.from('noticias').select('*').order('created_at', { ascending: false });
        if (nRows) {
          customNews = nRows.map(r => ({
            id: r.id, custom: true, categoria: r.categoria, fecha: r.fecha,
            titulo: r.titulo, resumen: r.resumen, detalle: r.detalle,
            imagen: r.imagen_url || '', autor: r.autor
          }));
        }
        const { data: pRows } = await sb.from('fotos').select('*').order('created_at', { ascending: false });
        if (pRows) {
          customPhotos = pRows.map(r => ({
            id: r.id, custom: true, src: r.url, title: r.titulo, desc: r.descripcion, autor: r.autor
          }));
        }
        if (currentAdmin) {
          const { data: aRows } = await sb.from('tutores_alumnos').select('*').order('grupo', { ascending: true }).order('alumno_nombre', { ascending: true });
          if (aRows) {
            studentsDirectory = aRows;
          }
          const { data: jRows } = await sb.from('justificantes').select('*').order('created_at', { ascending: false });
          if (jRows) {
            justificantes = jRows.map(r => ({
              id: r.id, folio: r.folio, matricula: r.matricula, alumno: r.alumno,
              grupo: r.grupo, tutor: r.tutor, fechaFalta: r.fecha_falta,
              motivo: r.motivo, notas: r.notas, comprobante: r.comprobante_url || '', estado: r.estado, recibidoEl: r.created_at || ''
            }));
          }
        }
        updateAdminUI();
      } catch (err) {
        console.error('Error sincronizando con Supabase:', err);
      }
    }

const ADMIN_ACCOUNTS = [
      { email: 'direccion@esgaja.edu.mx', pass: 'Arg2026!', name: 'Prof. Alejandro Garza', role: 'Dirección' },
      { email: 'subdireccion@esgaja.edu.mx', pass: 'Sub2026!', name: 'Profa. Mariana Cantú', role: 'Subdirección' },
      { email: 'control.escolar@esgaja.edu.mx', pass: 'Ctrl2026!', name: 'Lic. Roberto Salinas', role: 'Control Escolar' },
      { email: 'secretaria@esgaja.edu.mx', pass: 'Sec2026!', name: 'Secretaría de Grupos', role: 'Secretarios' }
    ];

    const TEACHERS_BY_GROUP = {
      '1° E': [
        'ESPAÑOL: PROFRA. MA. GUADALUPE MORALES',
        'MATEMÁTICAS: PROFRA. NADIA TORRES',
        'CIENCIAS: PROFRA. ANA LAURA GUERRERO',
        'HISTORIA: PROFRA. M. DE LOURDES RODRIGUEZ',
        'INGLÉS: PROFRA. ELSA ANTONIELA RAMIREZ',
        'EDUC. FÍSICA: PROFR. LUIS LARO ALANIS',
        'ARTES: PROFRA. ANDREA CAB PEÑA',
        'F.C.E.: PROFRA. LYLIA BARRERA',
        'TALLER: PROFRA. MARIANELA PEÑA GARZA'
      ],
      '2° A': [
        'ESPAÑOL: PROFR. EDIEL HINOJOSA',
        'MATEMÁTICAS: PROFRA. ERIKA CUELLAR',
        'CIENCIAS: PROFRA. ANA LAURA GUERRERO',
        'HISTORIA: PROFRA. MARIBEL VAZQUEZ',
        'INGLÉS: PROFRA. GABRIELA RAMIREZ',
        'EDUC. FÍSICA: PROFR. LUIS LARO ALANIS',
        'ARTES: PROFRA. ANDREA CAB',
        'F.C.E.: PROFRA. LETICIA GARCIA',
        'TECNOLOGÍA: PROFR. CESAR A. BARRERA'
      ],
      '2° B': [
        'ESPAÑOL: PROFR. EDIEL HINOJOSA',
        'MATEMÁTICAS: PROFRA. ERIKA CUELLAR',
        'CIENCIAS: PROFRA. ANA LAURA GUERRERO',
        'HISTORIA: PROFR. ALDO MENA',
        'INGLÉS: PROFRA. GABRIELA RAMIREZ',
        'EDUC. FÍSICA: PROFR. LUIS LAURO ALANIS',
        'ARTES: PROFRA. ANDREA CAB',
        'F.C.E.: PROFRA. LETICIA GARCIA',
        'TECNOLOGÍA: PROFR. JORGE GARCIA MTZ.'
      ],
      '2° C': [
        'ESPAÑOL: PROFR. EDIEL HINOJOSA',
        'MATEMÁTICAS: PROFRA. ERIKA CUELLAR',
        'CIENCIAS: PROFRA. VICTOR HERNANDEZ',
        'HISTORIA: PROFRA. ALDO MENA',
        'INGLÉS: PROFRA. GABRIELA RAMIREZ',
        'EDUC. FÍSICA: PROFR. LUIS LARO ALANIS',
        'ARTES: PROFRA. ANDREA CAB',
        'F.C.E.: PROFRA. LETICIA GARCIA',
        'TECNOLOGÍA: PROFRA. SAADIA MARTINEZ J'
      ],
      '2° D': [
        'ESPAÑOL: PROFR. EDIEL HINOJOSA',
        'MATEMÁTICAS: PROFRA. ERIKA CUELLAR',
        'CIENCIAS: PROFRA. VICTOR HERNANDEZ',
        'HISTORIA: PROFRA. ALDO MENA',
        'INGLÉS: PROFRA. GABRIELA RAMIREZ',
        'EDUC. FÍSICA: PROFR. LUIS LARO ALANIS',
        'ARTES: PROFRA. ANDREA CAB',
        'F.C.E.: PROFRA. LETICIA GARCIA',
        'TECNOLOGÍA: MARIANELA PEÑA'
      ],
      '3° F': [
        'ESPAÑOL: PROFRA. ROSA LINDA CHAPA',
        'MATEMÁTICAS: PROFR. JUAN ABDON RDZ.',
        'CIENCIAS: PROFR. MARVIN VENTURA',
        'HISTORIA: PROFRA. KATIA BARRERA',
        'INGLÉS: PROFRA. GABRIELA RAMIREZ',
        'EDUC. FÍSICA: PROFR. NORBERTO GARCIA',
        'ARTES: PROFRA. ANDREA CAB',
        'F.C.E.: PROFRA. ANTONIA ELIZONDO',
        'TALLER: PROFR. CESAR A. BARRERA'
      ]
    };

    const DEFAULT_SUBJECTS = [
      'ESPAÑOL', 'MATEMÁTICAS', 'CIENCIAS', 'HISTORIA',
      'INGLÉS', 'EDUC. FÍSICA', 'ARTES', 'F.C.E.', 'TECNOLOGÍA / TALLER'
    ];

    function calcDaysInclusive(startStr, endStr) {
      if (!startStr) return 1;
      const s = new Date(startStr + 'T00:00:00');
      const e = endStr ? new Date(endStr + 'T00:00:00') : s;
      if (isNaN(s.getTime()) || isNaN(e.getTime()) || e < s) return 1;
      return Math.round((e - s) / 86400000) + 1;
    }

    function formatLongSpanishDate(dateStr) {
      const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
      const d = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();
      if (isNaN(d.getTime())) return dateStr || '';
      return `${d.getDate()} de ${months[d.getMonth()]} de ${d.getFullYear()}`;
    }

    function parseSpecialMeta(j) {
      const m = (j.notas || '').match(/^\[Del (\d{4}-\d{2}-\d{2}) al (\d{4}-\d{2}-\d{2}) · (\d+) días(?: · Justificante Especial)?\]\s*/);
      if (m) {
        return {
          fechaInicio: m[1],
          fechaFin: m[2],
          dias: Number(m[3]),
          esEspecial: Number(m[3]) >= 3,
          notasLimpias: (j.notas || '').slice(m[0].length)
        };
      }
      return {
        fechaInicio: j.fechaFalta,
        fechaFin: j.fechaFin || j.fechaFalta,
        dias: j.dias || 1,
        esEspecial: (j.dias || 1) >= 3,
        notasLimpias: j.notas || ''
      };
    }

    function isSecretarioRole(admin) {
      return Boolean(admin && (admin.role || '').toLowerCase().includes('secretari'));
    }

    function isPrefecturaRole(admin) {
      return Boolean(admin && (admin.role || '').toLowerCase().includes('prefect'));
    }

    function getVisibleJustificantes() {
      if (!currentAdmin) return [];
      const isSec = isSecretarioRole(currentAdmin);
      return justificantes.filter(j => {
        const meta = parseSpecialMeta(j);
        return isSec ? meta.esEspecial : !meta.esEspecial;
      });
    }

    const PARENT_ACCOUNTS = [
      { matricula: 'ALUM-101', pin: 'TUTOR-4821', tutor: 'Sra. Patricia Mendoza', alumno: 'Sofía Hernández Mendoza', grupo: '1° A' },
      { matricula: 'ALUM-204', pin: 'TUTOR-7390', tutor: 'Sr. Carlos Ramírez', alumno: 'Diego Ramírez López', grupo: '2° B' },
      { matricula: 'ALUM-308', pin: 'TUTOR-1594', tutor: 'Sra. Laura Torres', alumno: 'Valeria Cruz Torres', grupo: '3° C' }
    ];

    const STORAGE_KEYS = {
      session: 'esgaja_admin_session_v1',
      customNews: 'esgaja_custom_news_v1',
      customPhotos: 'esgaja_custom_photos_v1',
      justificantes: 'esgaja_justificantes_v1',
      students: 'esgaja_students_v1'
    };

    const DEFAULT_STUDENTS = [];

    const DEFAULT_NEWS = [
      {
        id: 1,
        categoria: 'Avisos',
        fecha: '7 de diciembre de 2026',
        titulo: 'Fechas de cierre de año y vacaciones de invierno',
        resumen: 'El último día de clases de 2026 será el viernes 18 de diciembre. Conoce las fechas de regreso en enero.',
        detalle: 'De acuerdo con el Calendario Escolar 2026–2027 de la SEP, el último día de clases antes del receso será el viernes 18 de diciembre de 2026. El periodo vacacional de invierno comprende del 21 de diciembre de 2026 al 5 de enero de 2027. El miércoles 6 de enero habrá suspensión de labores docentes, por lo que las clases se reanudan el jueves 7 de enero de 2027 en horario habitual.'
      },
      {
        id: 2,
        categoria: 'Académico',
        fecha: '4 de diciembre de 2026',
        titulo: 'Primera sesión de Consejo Técnico Escolar de 2027',
        resumen: 'Se recuerda a la comunidad escolar que el viernes 29 de enero se realizará la sesión ordinaria del CTE.',
        detalle: 'Con el objetivo de dar seguimiento al aprovechamiento académico y la planeación del segundo tramo del ciclo escolar 2026–2027, el personal docente participará en la sesión ordinaria del Consejo Técnico Escolar el viernes 29 de enero de 2027. Ese día no habrá actividades presenciales para el alumnado.'
      },
      {
        id: 3,
        categoria: 'Eventos',
        fecha: '1 de diciembre de 2026',
        titulo: 'Preinscripciones para el ciclo escolar 2027–2028',
        resumen: 'El periodo oficial de preinscripción para primer grado de secundaria será del 2 al 12 de febrero de 2027.',
        detalle: 'Invitamos a las familias con aspirantes a primer grado de secundaria a preparar su documentación con anticipación. Conforme al calendario oficial de la SEP, el periodo de preinscripciones para el ciclo escolar 2027–2028 se llevará a cabo del 2 al 12 de febrero de 2027.'
      }
    ];

    const DEFAULT_PHOTOS = [
      {
        src: 'assets/img/laboratorio-ciencias.jpg',
        title: 'Laboratorio de Ciencias',
        desc: 'Prácticas de biología, física y química para fortalecer el aprendizaje experimental.'
      },
      {
        src: 'assets/img/biblioteca-escolar.jpg',
        title: 'Biblioteca Escolar',
        desc: 'Espacio tranquilo de lectura, consulta bibliográfica y trabajo en equipo.'
      },
      {
        src: 'assets/img/canchas-deportivas.jpg',
        title: 'Canchas y Patio Deportivo',
        desc: 'Área al aire libre para educación física, torneos escolares y activación.'
      }
    ];

    const CALENDAR_EVENTS = [
      { fecha: '18 dic 2026', titulo: 'Último día de clases de 2026', tipo: 'Escolar', periodo: 'Dic-Ene' },
      { fecha: '21 dic – 5 ene', titulo: 'Vacaciones de invierno', tipo: 'Vacaciones', periodo: 'Dic-Ene' },
      { fecha: '6 ene 2027', titulo: 'Suspensión de labores docentes', tipo: 'Suspensión', periodo: 'Dic-Ene' },
      { fecha: '7 ene 2027', titulo: 'Regreso a clases', tipo: 'Escolar', periodo: 'Dic-Ene' },
      { fecha: '29 ene 2027', titulo: 'Consejo Técnico Escolar (CTE)', tipo: 'CTE', periodo: 'Dic-Ene' },
      { fecha: '1 feb 2027', titulo: 'Suspensión de labores docentes', tipo: 'Suspensión', periodo: 'Feb-Mar' },
      { fecha: '2 – 12 feb 2027', titulo: 'Preinscripciones Ciclo 2027–2028', tipo: 'Escolar', periodo: 'Feb-Mar' },
      { fecha: '26 feb 2027', titulo: 'Consejo Técnico Escolar (CTE)', tipo: 'CTE', periodo: 'Feb-Mar' },
      { fecha: '15 mar 2027', titulo: 'Suspensión de labores docentes', tipo: 'Suspensión', periodo: 'Feb-Mar' },
      { fecha: '22 mar – 3 abr', titulo: 'Vacaciones de Semana Santa', tipo: 'Vacaciones', periodo: 'Feb-Mar' },
      { fecha: '30 abr 2027', titulo: 'Consejo Técnico Escolar (CTE)', tipo: 'CTE', periodo: 'Abr-Jul' },
      { fecha: '5 may 2027', titulo: 'Suspensión de labores docentes', tipo: 'Suspensión', periodo: 'Abr-Jul' },
      { fecha: '28 may 2027', titulo: 'Consejo Técnico Escolar (CTE)', tipo: 'CTE', periodo: 'Abr-Jul' },
      { fecha: '25 jun 2027', titulo: 'Consejo Técnico Escolar (CTE)', tipo: 'CTE', periodo: 'Abr-Jul' },
      { fecha: '9 jul 2027', titulo: 'Fin de clases del ciclo 2026–2027', tipo: 'Escolar', periodo: 'Abr-Jul' }
    ];

    const BADGE_STYLES = {
      Avisos: 'bg-cyan-100 text-cyan-800',
      Boletín: 'bg-indigo-100 text-indigo-800',
      Académico: 'bg-blue-100 text-blue-800',
      Eventos: 'bg-teal-100 text-teal-800',
      Vacaciones: 'bg-teal-100 text-teal-800',
      Suspensión: 'bg-rose-100 text-rose-800',
      CTE: 'bg-amber-100 text-amber-800',
      Escolar: 'bg-blue-100 text-blue-800'
    };

    let activeNewsFilter = 'Todas';
    let activeCalFilter = 'Todos';
    let toastTimer = null;
    let currentAdmin = null;
    let customNews = [];
    let customPhotos = [];
    let pendingPhotoDataUrl = '';
    let pendingNewsImageDataUrl = '';
    let pendingJustProofDataUrl = '';
    let verifiedParent = null;
    let justificantes = [];
    let studentsDirectory = [...DEFAULT_STUDENTS];

    function loadStoredState() {
      try {
        const sSession = localStorage.getItem(STORAGE_KEYS.session);
        if (sSession) currentAdmin = JSON.parse(sSession);
        const sNews = localStorage.getItem(STORAGE_KEYS.customNews);
        if (sNews) customNews = JSON.parse(sNews);
        const sPhotos = localStorage.getItem(STORAGE_KEYS.customPhotos);
        if (sPhotos) customPhotos = JSON.parse(sPhotos);
        const sJust = localStorage.getItem(STORAGE_KEYS.justificantes);
        if (sJust) justificantes = JSON.parse(sJust);
        const sStudents = localStorage.getItem(STORAGE_KEYS.students);
        if (sStudents) studentsDirectory = JSON.parse(sStudents);
      } catch (e) {}
    }

    function saveState(key, val) {
      try {
        if (val === null) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(val));
      } catch (e) {}
    }

    function getAllNews() {
      return [...customNews, ...DEFAULT_NEWS];
    }

    function getAllPhotos() {
      return [...customPhotos, ...DEFAULT_PHOTOS];
    }

    function updateAdminUI() {
      const bar = document.getElementById('admin-bar');
      const barUser = document.getElementById('admin-bar-user');
      const navLabel = document.getElementById('admin-nav-label');
      const mobLabel = document.getElementById('admin-mobile-label');

      const pubNewsBtn = document.getElementById('open-publish-news-btn');
      const pubPhotoBtn = document.getElementById('open-publish-photo-btn');
      const justBtn = document.getElementById('open-admin-justificantes-btn');
      const alumBtn = document.getElementById('open-admin-alumnos-btn');
      const prefBtn = document.getElementById('open-prefectura-btn');
      const justBtnLabel = document.querySelector('#open-admin-justificantes-btn span:first-of-type');

      if (currentAdmin) {
        const isSec = isSecretarioRole(currentAdmin);
        const isPref = isPrefecturaRole(currentAdmin);
        bar.classList.remove('hidden');
        barUser.textContent = `${currentAdmin.name} · ${currentAdmin.role}`;
        navLabel.textContent = currentAdmin.role;
        mobLabel.textContent = `Admin: ${currentAdmin.role}`;
        document.getElementById('header-logout-btn').classList.remove('hidden');
        document.getElementById('mobile-logout-btn').classList.remove('hidden');
        if (pubNewsBtn) pubNewsBtn.classList.toggle('hidden', isSec || isPref);
        if (pubPhotoBtn) pubPhotoBtn.classList.toggle('hidden', isSec || isPref);
        if (justBtn) justBtn.classList.toggle('hidden', isPref);
        if (alumBtn) alumBtn.classList.toggle('hidden', isPref);
        if (prefBtn) prefBtn.classList.toggle('hidden', !isPref);
        if (justBtnLabel) justBtnLabel.textContent = isSec ? 'Justificantes Especiales' : 'Justificantes';
      } else {
        bar.classList.add('hidden');
        barUser.textContent = '';
        navLabel.textContent = 'Acceso Admin';
        mobLabel.textContent = 'Acceso Admin';
        document.getElementById('header-logout-btn').classList.add('hidden');
        document.getElementById('mobile-logout-btn').classList.add('hidden');
      }
      updateAdminJustBadge();
      renderNews();
      renderPhotos();
      if (window.lucide) window.lucide.createIcons();
    }

    function updateAdminJustBadge() {
      const badge = document.getElementById('admin-just-count');
      if (!badge) return;
      const pending = getVisibleJustificantes().filter(j => j.estado === 'Pendiente').length;
      badge.textContent = String(pending);
    }

    const JUST_STATUS_STYLES = {
      Pendiente: 'bg-amber-100 text-amber-800',
      Aprobado: 'bg-emerald-100 text-emerald-800',
      Rechazado: 'bg-rose-100 text-rose-800'
    };

    function renderParentHistory() {
      const list = document.getElementById('parent-history-list');
      if (!verifiedParent) return;
      const mine = justificantes.filter(j => j.matricula === verifiedParent.matricula);
      if (mine.length === 0) {
        list.innerHTML = '<p class="text-slate-400">Aún no hay justificantes registrados para este alumno.</p>';
        return;
      }
      list.innerHTML = mine.map(j => `
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
          <div>
            <p class="font-semibold text-slate-800">${j.folio} · Falta: ${j.fechaFalta}</p>
            <p class="text-slate-500">${j.motivo}</p>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${JUST_STATUS_STYLES[j.estado] || 'bg-slate-100 text-slate-700'}">${j.estado}</span>
        </div>
      `).join('');
    }

    function buildOficioHTML(j) {
      const meta = parseSpecialMeta(j);
      const todayStr = formatLongSpanishDate(new Date().toISOString().slice(0, 10)).toLowerCase();
      const inicioStr = formatLongSpanishDate(meta.fechaInicio);
      const finStr = formatLongSpanishDate(meta.fechaFin);
      const motivoText = (meta.notasLimpias || j.motivo || '').trim();
      const teachers = TEACHERS_BY_GROUP[j.grupo] || DEFAULT_SUBJECTS.map(m => `${m}:`);

      return `
        <div class="oficio-page p-6 sm:p-8 border border-slate-300 rounded-xl bg-white text-slate-900 font-serif">
          <div class="text-right text-xs sm:text-sm font-bold leading-snug">
            <p>ASUNTO: JUSTIFICANTE</p>
            <p>DIRECCION: PLANTEL</p>
          </div>
          <p class="text-right text-xs sm:text-sm mt-4 mb-8">Ciudad Miguel Alemán, Tamaulipas, a ${todayStr}.</p>
          <p class="text-xs sm:text-sm font-bold mb-6">A QUIEN CORRESPONDA:</p>
          <p class="text-xs sm:text-sm leading-relaxed text-justify mb-4 indent-8">
            Informamos a Ud. que el alumno (a) <strong>${j.alumno.toUpperCase()}</strong>, del <strong>${j.grupo}</strong> no asistirá a clases del <strong>${inicioStr}</strong> al <strong>${finStr}</strong> por motivo de ${motivoText}.
          </p>
          <p class="text-xs sm:text-sm leading-relaxed text-justify mb-4 indent-8">
            Lo hacemos de su conocimiento con la finalidad de que se le justifiquen las faltas y se le reciban los trabajos de estas fechas a su regreso.
          </p>
          <p class="text-xs sm:text-sm leading-relaxed text-justify mb-10 indent-8">
            Seguros de que darán cumplimiento a lo antes solicitado, reconocemos en Ustedes su entrega y dedicación en bien de la Educación.
          </p>
          <div class="text-center text-xs sm:text-sm font-bold space-y-4 mt-8">
            <p class="tracking-[0.25em]">ATENTAMENTE</p>
            <p>LA EDUCACION NUESTRO AFAN, NUESTRA META LA EXCELENCIA</p>
            <p class="pt-4">SUBDIRECTORA DE LA ESCUELA</p>
            <p class="pt-4">MTRA. OMELDA GUADALUPE BARRERA BARRERA</p>
          </div>
          <p class="text-[11px] mt-8">Folio: ${j.folio}</p>
        </div>

        <div class="oficio-page p-6 sm:p-8 border border-slate-300 rounded-xl bg-white text-slate-900 font-sans">
          <h4 class="text-center text-sm font-bold uppercase mb-6">QUE ATIENDEN EN ${j.grupo}</h4>
          <div class="space-y-4">
            ${teachers.map(t => `
              <div class="flex items-end justify-between gap-4 text-xs sm:text-sm">
                <span class="font-bold uppercase">${t}</span>
                <span class="flex-1 max-w-[210px] border-b border-slate-800 h-4"></span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    function openOficioModal(j) {
      document.getElementById('oficio-preview-content').innerHTML = buildOficioHTML(j);
      document.getElementById('oficio-modal').classList.remove('hidden');
      if (window.lucide) window.lucide.createIcons();
    }

    function formatReceivedDate(iso) {
      if (!iso) return 'Reciente';
      try {
        const d = new Date(iso);
        return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      } catch (e) { return 'Reciente'; }
    }

    function renderAdminJustificantes() {
      const list = document.getElementById('admin-just-list');
      const visible = getVisibleJustificantes();
      const isSec = isSecretarioRole(currentAdmin);
      const titleEl = document.getElementById('admin-just-title');
      if (titleEl) {
        titleEl.textContent = isSec
          ? 'Registro de Justificantes Especiales (3+ días)'
          : 'Registro de Justificantes Recibidos (1–2 días)';
      }

      const total = visible.length;
      const pending = visible.filter(j => j.estado === 'Pendiente').length;
      const approved = visible.filter(j => j.estado === 'Aprobado').length;
      const rejected = visible.filter(j => j.estado === 'Rechazado').length;

      document.getElementById('just-stat-total').textContent = String(total);
      document.getElementById('just-stat-pending').textContent = String(pending);
      document.getElementById('just-stat-approved').textContent = String(approved);
      document.getElementById('just-stat-rejected').textContent = String(rejected);

      const q = (document.getElementById('admin-just-search')?.value || '').trim().toLowerCase();
      const statusFilter = document.getElementById('admin-just-status-filter')?.value || 'Todos';

      const filtered = visible.filter(j => {
        const matchesStatus = statusFilter === 'Todos' || j.estado === statusFilter;
        const matchesQuery = !q ||
          (j.alumno || '').toLowerCase().includes(q) ||
          (j.matricula || '').toLowerCase().includes(q) ||
          (j.folio || '').toLowerCase().includes(q) ||
          (j.tutor || '').toLowerCase().includes(q);
        return matchesStatus && matchesQuery;
      });

      if (filtered.length === 0) {
        list.innerHTML = '<div class="text-center py-8 bg-slate-50 rounded-xl border border-slate-200 text-sm text-slate-500">No hay justificantes que coincidan con tu búsqueda o filtro.</div>';
        return;
      }

      list.innerHTML = filtered.map(j => {
        const meta = parseSpecialMeta(j);
        return `
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">${j.folio}</span>
              <span class="text-xs font-bold text-slate-900">${j.alumno} (${j.grupo})</span>
              ${meta.esEspecial ? `<span class="text-[11px] font-bold text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded-full border border-indigo-200">Especial (${meta.dias} días)</span>` : ''}
              <span class="text-[11px] text-slate-400">· Recibido: ${formatReceivedDate(j.recibidoEl)}</span>
            </div>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${JUST_STATUS_STYLES[j.estado] || 'bg-slate-100 text-slate-700'}">${j.estado}</span>
          </div>
          <div class="text-xs text-slate-600 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            <p><strong>Tutor verificado:</strong> ${j.tutor}</p>
            <p><strong>Matrícula:</strong> ${j.matricula}</p>
            <p><strong>Fecha(s) de falta:</strong> ${meta.dias > 1 ? `Del ${meta.fechaInicio} al ${meta.fechaFin} (${meta.dias} días)` : meta.fechaInicio}</p>
            <p><strong>Motivo:</strong> ${j.motivo}</p>
          </div>
          <p class="text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200">${meta.notasLimpias}</p>
          ${j.comprobante ? `
            <div class="flex items-center gap-3">
              <button type="button" data-view-proof="${j.id}" class="view-proof-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-semibold text-slate-700 transition">
                Ver comprobante adjunto
              </button>
            </div>
          ` : ''}
          <div class="flex flex-wrap items-center gap-2 pt-1">
            ${j.estado === 'Pendiente' ? `
              <button type="button" data-just-action="Aprobado" data-just-id="${j.id}" class="just-action-btn px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition">Aprobar</button>
              <button type="button" data-just-action="Rechazado" data-just-id="${j.id}" class="just-action-btn px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition">Rechazar</button>
            ` : ''}
            ${meta.esEspecial ? `
              <button type="button" data-open-oficio="${j.id}" class="open-oficio-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition">
                Generar Oficio y Lista de Firmas
              </button>
            ` : ''}
          </div>
        </div>
      `;}).join('');

      list.querySelectorAll('.view-proof-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = justificantes.find(j => Number(j.id) === Number(btn.dataset.viewProof));
          if (!item || !item.comprobante) return;
          const img = document.getElementById('photo-modal-img');
          img.src = item.comprobante;
          img.alt = `Comprobante ${item.folio}`;
          document.getElementById('photo-modal-title').textContent = `Comprobante — ${item.folio}`;
          document.getElementById('photo-modal-desc').textContent = `${item.alumno} (${item.grupo}) · Falta: ${item.fechaFalta}`;
          document.getElementById('photo-modal').classList.remove('hidden');
        });
      });

      list.querySelectorAll('.open-oficio-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = justificantes.find(j => Number(j.id) === Number(btn.dataset.openOficio));
          if (item) openOficioModal(item);
        });
      });

      list.querySelectorAll('.just-action-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = Number(btn.dataset.justId);
          const nextStatus = btn.dataset.justAction;
          if (typeof sb !== 'undefined' && sb) {
            const { error } = await sb.from('justificantes').update({ estado: nextStatus }).eq('id', id);
            if (error) {
              showInfoToast('Error al actualizar', 'No se pudo cambiar el estado en Supabase. Revisa los permisos UPDATE.');
              return;
            }
          }
          justificantes = justificantes.map(j => Number(j.id) === id ? { ...j, estado: nextStatus } : j);
          if (typeof sb === 'undefined' || !sb) saveState(STORAGE_KEYS.justificantes, justificantes);
          updateAdminJustBadge();
          renderAdminJustificantes();
          showInfoToast(`Justificante ${nextStatus.toLowerCase()}`, 'El estado se actualizó correctamente.');
        });
      });
    }

    function renderFacebookFeed() {
      const container = document.getElementById('facebook-embed-container');
      const linkBtn = document.getElementById('facebook-direct-link');
      if (!container) return;
      const fbUrl = (window.ESGAJA_FACEBOOK_URL || '').trim();
      const isConfigured = fbUrl.startsWith('http') && !fbUrl.includes('TU_URL_DE_FACEBOOK');

      if (!isConfigured) {
        container.innerHTML = `
          <div class="w-full rounded-xl bg-slate-50 border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
            <p class="font-semibold text-slate-700 mb-1">Feed de Facebook listo para conectar</p>
            <p>Pega el enlace de la página de Facebook de la escuela en <code class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800">js/supabase-config.js</code> (<code class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800">ESGAJA_FACEBOOK_URL</code>) para mostrar aquí las publicaciones en vivo.</p>
          </div>
        `;
        return;
      }

      if (linkBtn) {
        linkBtn.href = fbUrl;
        linkBtn.classList.remove('hidden');
      }
      const pluginSrc = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(fbUrl)}&tabs=timeline&width=500&height=520&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`;
      container.innerHTML = `
        <iframe
          src="${pluginSrc}"
          title="Publicaciones de Facebook de la escuela"
          class="w-full max-w-[500px] h-[520px] rounded-xl border border-slate-200 bg-white"
          style="border:none;overflow:hidden"
          scrolling="no"
          frameborder="0"
          allowfullscreen="true"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share">
        </iframe>
      `;
    }

    function renderNews() {
      const grid = document.getElementById('news-grid');
      const allNews = getAllNews();
      const items = activeNewsFilter === 'Todas'
        ? allNews
        : allNews.filter(n => n.categoria === activeNewsFilter);

      if (items.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-center py-10 bg-white rounded-2xl border border-slate-200 text-sm text-slate-500">No hay publicaciones en esta categoría por el momento.</div>`;
        return;
      }

      grid.innerHTML = items.map(item => `
        <article class="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition duration-200 flex flex-col justify-between">
          ${item.imagen ? `
            <div class="aspect-[16/9] w-full bg-slate-100 overflow-hidden border-b border-slate-100">
              <img src="${item.imagen}" alt="${item.titulo}" class="w-full h-full object-cover" />
            </div>
          ` : ''}
          <div class="p-6 flex-1 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between gap-2 mb-3">
                <span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${BADGE_STYLES[item.categoria] || 'bg-slate-100 text-slate-700'}">${item.categoria}</span>
                <span class="text-xs text-slate-400">${item.fecha}</span>
              </div>
              <h3 class="text-lg font-bold text-slate-900 leading-snug mb-2">${item.titulo}</h3>
              <p class="text-sm text-slate-600 leading-relaxed">${item.resumen}</p>
              ${item.autor ? `<p class="text-[11px] text-slate-400 mt-3 font-medium">Publicado por: ${item.autor}</p>` : ''}
            </div>
            <div class="mt-5 flex items-center justify-between gap-2">
              <button type="button" data-news-id="${item.id}" class="open-news-btn inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-cyan-600 transition">
                ${item.imagen ? 'Ver aviso y flyer' : 'Leer aviso completo'}
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
              ${currentAdmin && item.custom ? `<button type="button" data-del-news="${item.id}" class="del-news-btn text-xs font-semibold text-rose-600 hover:text-rose-700 px-2 py-1 rounded-lg hover:bg-rose-50 transition">Eliminar</button>` : ''}
            </div>
          </div>
        </article>
      `).join('');

      grid.querySelectorAll('.open-news-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = getAllNews().find(n => String(n.id) === String(btn.dataset.newsId));
          if (!item) return;
          const badge = document.getElementById('news-modal-badge');
          badge.textContent = item.categoria;
          badge.className = `inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full mb-3 ${BADGE_STYLES[item.categoria] || 'bg-slate-100 text-slate-700'}`;
          document.getElementById('news-modal-title').textContent = item.titulo;
          document.getElementById('news-modal-date').textContent = item.autor ? `${item.fecha} · ${item.autor}` : item.fecha;
          const imgWrap = document.getElementById('news-modal-img-wrap');
          const imgEl = document.getElementById('news-modal-img');
          if (item.imagen) {
            imgEl.src = item.imagen;
            imgEl.alt = item.titulo;
            imgWrap.classList.remove('hidden');
          } else {
            imgEl.src = '';
            imgWrap.classList.add('hidden');
          }
          document.getElementById('news-modal-body').textContent = item.detalle;
          document.getElementById('news-modal').classList.remove('hidden');
        });
      });

      grid.querySelectorAll('.del-news-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = Number(btn.dataset.delNews);
          if (sb) {
            const { error } = await sb.from('noticias').delete().eq('id', id);
            if (error) {
              showInfoToast('Error al eliminar', 'No se pudo eliminar el aviso en Supabase.');
              return;
            }
          }
          customNews = customNews.filter(n => Number(n.id) !== id);
          if (!sb) saveState(STORAGE_KEYS.customNews, customNews);
          renderNews();
          showInfoToast('Publicación eliminada', 'El aviso fue retirado de la página.');
        });
      });

      if (window.lucide) window.lucide.createIcons();
    }

    function renderPhotos() {
      const grid = document.getElementById('photos-grid');
      const allPhotos = getAllPhotos();

      grid.innerHTML = allPhotos.map((p, idx) => `
        <div class="group rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/80 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition duration-200 flex flex-col">
          <button type="button" data-photo-idx="${idx}" class="photo-card text-left flex-1 flex flex-col">
            <div class="aspect-[4/3] w-full overflow-hidden bg-slate-200">
              <img src="${p.src}" alt="${p.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
            </div>
            <div class="p-5 flex-1">
              <h3 class="font-bold text-slate-900 text-base">${p.title}</h3>
              <p class="text-xs text-slate-600 mt-1">${p.desc}</p>
              ${p.autor ? `<p class="text-[11px] text-slate-400 mt-2 font-medium">Subida por: ${p.autor}</p>` : ''}
            </div>
          </button>
          ${currentAdmin && p.custom ? `<div class="px-5 pb-3 flex justify-end"><button type="button" data-del-photo="${p.id}" class="del-photo-btn text-xs font-semibold text-rose-600 hover:text-rose-700 px-2.5 py-1 rounded-lg hover:bg-rose-50 transition">Eliminar foto</button></div>` : ''}
        </div>
      `).join('');

      grid.querySelectorAll('.photo-card').forEach(card => {
        card.addEventListener('click', () => {
          const p = getAllPhotos()[Number(card.dataset.photoIdx)];
          if (!p) return;
          const img = document.getElementById('photo-modal-img');
          img.src = p.src;
          img.alt = p.title;
          document.getElementById('photo-modal-title').textContent = p.title;
          document.getElementById('photo-modal-desc').textContent = p.autor ? `${p.desc} (${p.autor})` : p.desc;
          document.getElementById('photo-modal').classList.remove('hidden');
        });
      });

      grid.querySelectorAll('.del-photo-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = Number(btn.dataset.delPhoto);
          if (sb) {
            const { error } = await sb.from('fotos').delete().eq('id', id);
            if (error) {
              showInfoToast('Error al eliminar', 'No se pudo eliminar la fotografía en Supabase.');
              return;
            }
          }
          customPhotos = customPhotos.filter(p => Number(p.id) !== id);
          if (!sb) saveState(STORAGE_KEYS.customPhotos, customPhotos);
          renderPhotos();
          showInfoToast('Fotografía eliminada', 'La imagen fue retirada de la galería.');
        });
      });
    }

    function renderCalendar() {
      const list = document.getElementById('calendar-list');
      const items = activeCalFilter === 'Todos'
        ? CALENDAR_EVENTS
        : CALENDAR_EVENTS.filter(ev => ev.periodo === activeCalFilter);

      list.innerHTML = items.map(ev => `
        <div class="flex items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm hover:shadow-md transition">
          <div class="flex items-center gap-3.5 min-w-0">
            <div class="px-3 py-2 rounded-xl bg-blue-50 text-blue-800 text-xs font-bold text-center shrink-0 min-w-[112px] border border-blue-100">
              ${ev.fecha}
            </div>
            <p class="font-semibold text-slate-800 text-sm truncate">${ev.titulo}</p>
          </div>
          <span class="text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${BADGE_STYLES[ev.tipo] || 'bg-slate-100 text-slate-700'}">${ev.tipo}</span>
        </div>
      `).join('');
    }

    function showInfoToast(title, subtitle) {
      const toast = document.getElementById('toast');
      document.getElementById('toast-title').textContent = title;
      toast.querySelector('p.text-slate-300').textContent = subtitle;
      toast.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.add('hidden'), 3800);
    }

    function showComingSoonToast(label) {
      showInfoToast(label, 'Este apartado solo muestra el título por ahora; su funcionamiento se habilitará próximamente.');
    }

    function formatSpanishDate() {
      const months = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
      const d = new Date();
      return `${d.getDate()} de ${months[d.getMonth()]} de ${d.getFullYear()}`;
    }

    document.addEventListener('DOMContentLoaded', () => {
      loadStoredState();
      updateAdminUI();
      syncFromSupabase();
      renderCalendar();
      renderFacebookFeed();
      if (window.lucide) window.lucide.createIcons();

      // Acceso administrativo y modales
      const loginModal = document.getElementById('login-modal');
      const publishNewsModal = document.getElementById('publish-news-modal');
      const publishPhotoModal = document.getElementById('publish-photo-modal');

      function openAdminAction() {
        if (currentAdmin) {
          document.getElementById('admin-bar').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          showInfoToast(`Sesión activa: ${currentAdmin.name}`, 'Usa los botones de la barra superior para publicar anuncios o subir fotos.');
        } else {
          document.getElementById('login-error').classList.add('hidden');
          loginModal.classList.remove('hidden');
        }
      }

      document.getElementById('admin-nav-btn').addEventListener('click', openAdminAction);
      document.getElementById('admin-mobile-btn').addEventListener('click', () => {
        document.getElementById('mobile-menu').classList.add('hidden');
        document.getElementById('mobile-menu-btn').setAttribute('aria-expanded', 'false');
        openAdminAction();
      });

      document.getElementById('close-login-modal').addEventListener('click', () => loginModal.classList.add('hidden'));
      loginModal.addEventListener('click', (e) => { if (e.target === loginModal) loginModal.classList.add('hidden'); });

      document.querySelectorAll('.quick-fill-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.getElementById('login-email').value = btn.dataset.fillEmail;
          document.getElementById('login-pass').value = btn.dataset.fillPass;
          document.getElementById('login-error').classList.add('hidden');
        });
      });

      document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim().toLowerCase();
        const pass = document.getElementById('login-pass').value;
        const errEl = document.getElementById('login-error');

        if (sb) {
          const { data, error } = await sb.auth.signInWithPassword({ email, password: pass });
          if (error || !data.user) {
            errEl.textContent = 'Credenciales incorrectas o usuario no autorizado en Supabase.';
            errEl.classList.remove('hidden');
            return;
          }
          const { data: prof } = await sb.from('admin_profiles').select('name, role, email').eq('user_id', data.user.id).single();
          if (!prof) {
            await sb.auth.signOut();
            errEl.textContent = 'Tu cuenta no está registrada en admin_profiles.';
            errEl.classList.remove('hidden');
            return;
          }
          currentAdmin = prof;
          loginModal.classList.add('hidden');
          document.getElementById('login-form').reset();
          await syncFromSupabase();
          showInfoToast(`Bienvenido(a), ${currentAdmin.name}`, `Sesión iniciada como ${currentAdmin.role}.`);
          return;
        }

        const match = ADMIN_ACCOUNTS.find(a => a.email.toLowerCase() === email && a.pass === pass);
        if (!match) {
          errEl.textContent = 'Credenciales incorrectas. Verifica tu correo institucional y contraseña.';
          errEl.classList.remove('hidden');
          return;
        }

        currentAdmin = { email: match.email, name: match.name, role: match.role };
        saveState(STORAGE_KEYS.session, currentAdmin);
        loginModal.classList.add('hidden');
        document.getElementById('login-form').reset();
        updateAdminUI();
        showInfoToast(`Bienvenido(a), ${currentAdmin.name}`, `Sesión iniciada como ${currentAdmin.role}. Ya puedes publicar anuncios y fotos.`);
      });

      const logoutConfirmModal = document.getElementById('logout-confirm-modal');
      function openLogoutConfirm() {
        document.getElementById('mobile-menu').classList.add('hidden');
        document.getElementById('mobile-menu-btn').setAttribute('aria-expanded', 'false');
        logoutConfirmModal.classList.remove('hidden');
      }
      document.getElementById('header-logout-btn').addEventListener('click', openLogoutConfirm);
      document.getElementById('mobile-logout-btn').addEventListener('click', openLogoutConfirm);
      document.getElementById('cancel-logout-btn').addEventListener('click', () => logoutConfirmModal.classList.add('hidden'));
      logoutConfirmModal.addEventListener('click', (e) => { if (e.target === logoutConfirmModal) logoutConfirmModal.classList.add('hidden'); });
      document.getElementById('confirm-logout-btn').addEventListener('click', async () => {
        if (typeof sb !== 'undefined' && sb) await sb.auth.signOut();
        currentAdmin = null;
        saveState(STORAGE_KEYS.session, null);
        logoutConfirmModal.classList.add('hidden');
        updateAdminUI();
        showInfoToast('Sesión cerrada', 'Los controles de publicación han sido bloqueados.');
      });

      // Publicar Anuncio / Boletín (con imagen/flyer opcional)
      function resetNewsImageInput() {
        pendingNewsImageDataUrl = '';
        document.getElementById('news-image-input').value = '';
        document.getElementById('news-image-preview').src = '';
        document.getElementById('news-image-preview-wrap').classList.add('hidden');
      }

      document.getElementById('open-publish-news-btn').addEventListener('click', () => {
        if (!currentAdmin) return openAdminAction();
        resetNewsImageInput();
        publishNewsModal.classList.remove('hidden');
      });
      document.getElementById('close-publish-news-modal').addEventListener('click', () => publishNewsModal.classList.add('hidden'));
      publishNewsModal.addEventListener('click', (e) => { if (e.target === publishNewsModal) publishNewsModal.classList.add('hidden'); });

      document.getElementById('clear-news-image-btn').addEventListener('click', resetNewsImageInput);

      document.getElementById('news-image-input').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) { resetNewsImageInput(); return; }
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            const maxW = 900;
            const scale = img.width > maxW ? maxW / img.width : 1;
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            pendingNewsImageDataUrl = canvas.toDataURL('image/jpeg', 0.80);
            document.getElementById('news-image-preview').src = pendingNewsImageDataUrl;
            document.getElementById('news-image-preview-wrap').classList.remove('hidden');
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });

      document.getElementById('publish-news-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!currentAdmin) return;
        const payload = {
          categoria: document.getElementById('news-cat-input').value,
          fecha: formatSpanishDate(),
          titulo: document.getElementById('news-title-input').value.trim(),
          resumen: document.getElementById('news-summary-input').value.trim(),
          detalle: document.getElementById('news-detail-input').value.trim(),
          autor: `${currentAdmin.name} (${currentAdmin.role})`
        };

        if (sb) {
          try {
            const imgUrl = pendingNewsImageDataUrl ? await uploadToSupabase('noticias', pendingNewsImageDataUrl) : '';
            const { error } = await sb.from('noticias').insert([{ ...payload, imagen_url: imgUrl }]);
            if (error) throw error;
            await syncFromSupabase();
          } catch (err) {
            showInfoToast('Error al publicar', 'No se pudo guardar en Supabase. Revisa las políticas o tu sesión.');
            return;
          }
        } else {
          customNews.unshift({ id: Date.now(), custom: true, imagen: pendingNewsImageDataUrl || '', ...payload });
          saveState(STORAGE_KEYS.customNews, customNews);
          renderNews();
        }

        publishNewsModal.classList.add('hidden');
        document.getElementById('publish-news-form').reset();
        resetNewsImageInput();
        document.getElementById('noticias').scrollIntoView({ behavior: 'smooth' });
        showInfoToast('Comunicado publicado', 'Tu anuncio ya es visible en Noticias y Avisos.');
      });

      // Subir Foto
      document.getElementById('open-publish-photo-btn').addEventListener('click', () => {
        if (!currentAdmin) return openAdminAction();
        pendingPhotoDataUrl = '';
        document.getElementById('photo-preview-wrap').classList.add('hidden');
        document.getElementById('photo-error').classList.add('hidden');
        publishPhotoModal.classList.remove('hidden');
      });
      document.getElementById('close-publish-photo-modal').addEventListener('click', () => publishPhotoModal.classList.add('hidden'));
      publishPhotoModal.addEventListener('click', (e) => { if (e.target === publishPhotoModal) publishPhotoModal.classList.add('hidden'); });

      document.getElementById('photo-file-input').addEventListener('change', (e) => {
        const file = e.target.files[0];
        const errEl = document.getElementById('photo-error');
        errEl.classList.add('hidden');
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            const maxW = 800;
            const scale = img.width > maxW ? maxW / img.width : 1;
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            pendingPhotoDataUrl = canvas.toDataURL('image/jpeg', 0.78);
            document.getElementById('photo-preview-img').src = pendingPhotoDataUrl;
            document.getElementById('photo-preview-wrap').classList.remove('hidden');
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });

      document.getElementById('publish-photo-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!currentAdmin) return;
        if (!pendingPhotoDataUrl) {
          const errEl = document.getElementById('photo-error');
          errEl.textContent = 'Espera un momento a que cargue la imagen o selecciona otro archivo.';
          errEl.classList.remove('hidden');
          return;
        }
        const title = document.getElementById('photo-title-input').value.trim();
        const desc = document.getElementById('photo-desc-input').value.trim();
        const autor = `${currentAdmin.name} (${currentAdmin.role})`;

        if (sb) {
          try {
            const url = await uploadToSupabase('fotos', pendingPhotoDataUrl);
            const { error } = await sb.from('fotos').insert([{ url, titulo: title, descripcion: desc, autor }]);
            if (error) throw error;
            await syncFromSupabase();
          } catch (err) {
            showInfoToast('Error al subir foto', 'No se pudo guardar la imagen en Supabase.');
            return;
          }
        } else {
          customPhotos.unshift({ id: Date.now(), custom: true, src: pendingPhotoDataUrl, title, desc, autor });
          saveState(STORAGE_KEYS.customPhotos, customPhotos);
          renderPhotos();
        }

        publishPhotoModal.classList.add('hidden');
        document.getElementById('publish-photo-form').reset();
        pendingPhotoDataUrl = '';
        document.getElementById('fotos').scrollIntoView({ behavior: 'smooth' });
        showInfoToast('Fotografía publicada', 'La imagen se agregó correctamente a la galería.');
      });

      // Filtros de noticias
      document.querySelectorAll('.news-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          activeNewsFilter = btn.dataset.filter;
          document.querySelectorAll('.news-filter-btn').forEach(b => {
            b.className = b === btn
              ? 'news-filter-btn px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-900 text-white transition'
              : 'news-filter-btn px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 transition';
          });
          renderNews();
        });
      });

      // Filtros de calendario
      document.querySelectorAll('.cal-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          activeCalFilter = btn.dataset.calFilter;
          document.querySelectorAll('.cal-filter-btn').forEach(b => {
            b.className = b === btn
              ? 'cal-filter-btn px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-900 text-white transition'
              : 'cal-filter-btn px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 transition';
          });
          renderCalendar();
        });
      });

      // Menú móvil
      const mobileBtn = document.getElementById('mobile-menu-btn');
      const mobileMenu = document.getElementById('mobile-menu');
      mobileBtn.addEventListener('click', () => {
        const isHidden = mobileMenu.classList.toggle('hidden');
        mobileBtn.setAttribute('aria-expanded', String(!isHidden));
      });
      document.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', () => {
          mobileMenu.classList.add('hidden');
          mobileBtn.setAttribute('aria-expanded', 'false');
        });
      });

      // Títulos de menú sin funcionamiento aún
      document.querySelectorAll('[data-coming-soon]').forEach(btn => {
        btn.addEventListener('click', () => {
          showComingSoonToast(btn.dataset.comingSoon);
          mobileMenu.classList.add('hidden');
          mobileBtn.setAttribute('aria-expanded', 'false');
        });
      });

      // Modal de noticias
      const newsModal = document.getElementById('news-modal');
      document.getElementById('close-news-modal').addEventListener('click', () => newsModal.classList.add('hidden'));
      newsModal.addEventListener('click', (e) => { if (e.target === newsModal) newsModal.classList.add('hidden'); });

      // Módulo de Justificantes con verificación de Padre/Tutor
      const justModal = document.getElementById('justificante-modal');
      const stepVerify = document.getElementById('just-step-verify');
      const stepForm = document.getElementById('just-step-form');
      const stepSuccess = document.getElementById('just-step-success');

      function showJustStep(step) {
        stepVerify.classList.toggle('hidden', step !== 'verify');
        stepForm.classList.toggle('hidden', step !== 'form');
        stepSuccess.classList.toggle('hidden', step !== 'success');
      }

      document.getElementById('open-justificante-btn').addEventListener('click', () => {
        document.getElementById('verify-error').classList.add('hidden');
        if (verifiedParent) {
          showJustStep('form');
          renderParentHistory();
        } else {
          showJustStep('verify');
        }
        justModal.classList.remove('hidden');
        if (window.lucide) window.lucide.createIcons();
      });

      document.getElementById('close-justificante-modal').addEventListener('click', () => justModal.classList.add('hidden'));
      justModal.addEventListener('click', (e) => { if (e.target === justModal) justModal.classList.add('hidden'); });

      document.querySelectorAll('.quick-parent-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.getElementById('verify-matricula').value = btn.dataset.fillMat;
          document.getElementById('verify-pin').value = btn.dataset.fillPin;
          document.getElementById('verify-error').classList.add('hidden');
        });
      });

      document.getElementById('parent-verify-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const mat = document.getElementById('verify-matricula').value.trim().toUpperCase();
        const pin = document.getElementById('verify-pin').value.trim();
        const errEl = document.getElementById('verify-error');
        let match = null;

        if (sb) {
          const { data, error } = await sb.rpc('verificar_tutor', { p_matricula: mat, p_codigo: pin });
          if (!error && data && data.ok) {
            match = { matricula: data.matricula, pin, tutor: data.tutor, alumno: data.alumno, grupo: data.grupo };
            const { data: hist } = await sb.rpc('consultar_justificantes_tutor', { p_matricula: mat, p_codigo: pin });
            if (hist) {
              const mapped = hist.map(h => ({ id: h.id, folio: h.folio, matricula: mat, fechaFalta: h.fecha_falta, motivo: h.motivo, estado: h.estado }));
              justificantes = [...mapped, ...justificantes.filter(j => j.matricula !== mat)];
            }
          }
        } else {
          const found = studentsDirectory.find(s => String(s.matricula).toUpperCase() === mat && s.codigo_tutor === pin && s.activo !== false);
          if (found) {
            match = { matricula: found.matricula, pin: found.codigo_tutor, tutor: found.tutor_nombre, alumno: found.alumno_nombre, grupo: found.grupo };
          }
        }

        if (!match) {
          errEl.textContent = 'No se pudo verificar la identidad del padre o tutor. Revisa la matrícula y el código asignado por Control Escolar.';
          errEl.classList.remove('hidden');
          return;
        }
        verifiedParent = match;
        document.getElementById('verified-tutor-name').textContent = match.tutor;
        document.getElementById('verified-student-info').textContent = `${match.alumno} (${match.grupo}) · ${match.matricula}`;
        document.getElementById('parent-verify-form').reset();
        showJustStep('form');
        renderParentHistory();
        if (window.lucide) window.lucide.createIcons();
      });

      document.getElementById('change-parent-btn').addEventListener('click', () => {
        verifiedParent = null;
        showJustStep('verify');
      });

      document.getElementById('just-proof-input').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) { pendingJustProofDataUrl = ''; return; }
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            const maxW = 800;
            const scale = img.width > maxW ? maxW / img.width : 1;
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            pendingJustProofDataUrl = canvas.toDataURL('image/jpeg', 0.78);
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });

      function updateSpecialBanner() {
        const start = document.getElementById('just-date-input').value;
        const end = document.getElementById('just-end-date-input').value || start;
        const days = calcDaysInclusive(start, end);
        const banner = document.getElementById('just-special-banner');
        document.getElementById('just-days-count').textContent = String(days);
        banner.classList.toggle('hidden', days < 3);
      }
      document.getElementById('just-date-input').addEventListener('change', () => {
        const start = document.getElementById('just-date-input').value;
        const endInput = document.getElementById('just-end-date-input');
        if (!endInput.value || endInput.value < start) endInput.value = start;
        endInput.min = start;
        updateSpecialBanner();
      });
      document.getElementById('just-end-date-input').addEventListener('change', updateSpecialBanner);

      document.getElementById('justificante-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!verifiedParent) return showJustStep('verify');
        const fechaFalta = document.getElementById('just-date-input').value;
        const motivo = document.getElementById('just-reason-input').value;
        const fechaFin = document.getElementById('just-end-date-input').value || fechaFalta;
        const dias = calcDaysInclusive(fechaFalta, fechaFin);
        const rawNotas = document.getElementById('just-notes-input').value.trim();
        const notas = dias >= 3
          ? `[Del ${fechaFalta} al ${fechaFin} · ${dias} días · Justificante Especial] ${rawNotas}`
          : (dias > 1 ? `[Del ${fechaFalta} al ${fechaFin} · ${dias} días] ${rawNotas}` : rawNotas);
        let folio = `JUS-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;

        if (sb) {
          try {
            const proofUrl = pendingJustProofDataUrl ? await uploadToSupabase('justificantes', pendingJustProofDataUrl) : '';
            const { data, error } = await sb.rpc('enviar_justificante', {
              p_matricula: verifiedParent.matricula,
              p_codigo: verifiedParent.pin,
              p_fecha_falta: fechaFalta,
              p_motivo: motivo,
              p_notas: notas,
              p_comprobante_url: proofUrl
            });
            if (error || !data || !data.ok) throw new Error('Error al enviar');
            folio = data.folio;
          } catch (err) {
            showInfoToast('Error al enviar', 'No se pudo registrar el justificante en Supabase.');
            return;
          }
        }

        const entry = {
          id: Date.now(),
          folio,
          matricula: verifiedParent.matricula,
          alumno: verifiedParent.alumno,
          grupo: verifiedParent.grupo,
          tutor: verifiedParent.tutor,
          fechaFalta,
          motivo,
          notas,
          comprobante: pendingJustProofDataUrl || '',
          estado: 'Pendiente',
          recibidoEl: new Date().toISOString()
        };
        justificantes.unshift(entry);
        if (!sb) saveState(STORAGE_KEYS.justificantes, justificantes);
        updateAdminJustBadge();
        document.getElementById('justificante-form').reset();
        pendingJustProofDataUrl = '';
        document.getElementById('just-success-folio').textContent = folio;
        showJustStep('success');
        if (window.lucide) window.lucide.createIcons();
      });

      document.getElementById('just-back-form-btn').addEventListener('click', () => {
        showJustStep('form');
        renderParentHistory();
      });

      // Bandeja Admin de Justificantes
      const adminJustModal = document.getElementById('admin-justificantes-modal');
      document.getElementById('open-admin-justificantes-btn').addEventListener('click', async () => {
        if (!currentAdmin) return openAdminAction();
        if (sb) await syncFromSupabase();
        renderAdminJustificantes();
        adminJustModal.classList.remove('hidden');
      });
      document.getElementById('close-admin-just-modal').addEventListener('click', () => adminJustModal.classList.add('hidden'));

      const oficioModal = document.getElementById('oficio-modal');
      document.getElementById('close-oficio-modal').addEventListener('click', () => oficioModal.classList.add('hidden'));
      oficioModal.addEventListener('click', (e) => { if (e.target === oficioModal) oficioModal.classList.add('hidden'); });
      document.getElementById('print-oficio-btn').addEventListener('click', () => {
        const html = document.getElementById('oficio-preview-content').innerHTML;
        const w = window.open('', '_blank', 'width=850,height=900');
        if (!w) { showInfoToast('Bloqueo de ventana', 'Permite ventanas emergentes para imprimir o guardar el oficio en PDF.'); return; }
        w.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Oficio de Justificante Especial</title><style>
          body { font-family: Arial, sans-serif; color: #111; margin: 0; padding: 24px; }
          .oficio-page { page-break-after: always; padding: 24px 32px; max-width: 720px; margin: 0 auto 24px; }
          .oficio-page:last-child { page-break-after: auto; }
          .font-serif { font-family: Georgia, "Times New Roman", serif; }
          .text-right { text-align: right; } .text-center { text-align: center; } .text-justify { text-align: justify; }
          .font-bold { font-weight: bold; } .uppercase { text-transform: uppercase; }
          .indent-8 { text-indent: 32px; } .leading-relaxed { line-height: 1.65; }
          .mb-4 { margin-bottom: 14px; } .mb-6 { margin-bottom: 22px; } .mb-8 { margin-bottom: 28px; } .mb-10 { margin-bottom: 36px; }
          .mt-4 { margin-top: 14px; } .mt-8 { margin-top: 28px; } .pt-4 { padding-top: 14px; }
          .space-y-4 > * + * { margin-top: 16px; }
          .flex { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; }
          .flex-1 { flex: 1; max-width: 220px; border-bottom: 1px solid #111; height: 16px; }
          @media print { .oficio-page { border: none !important; margin: 0 auto; } }
        </style></head><body>${html}<script>window.onload=function(){window.print();};<\/script></body></html>`);
        w.document.close();
      });
      document.getElementById('admin-just-search').addEventListener('input', renderAdminJustificantes);
      document.getElementById('admin-just-status-filter').addEventListener('change', renderAdminJustificantes);
      document.getElementById('export-just-csv-btn').addEventListener('click', () => {
        const exportList = getVisibleJustificantes();
        if (exportList.length === 0) {
          showInfoToast('Sin registros', 'No hay justificantes para descargar.');
          return;
        }
        const headers = ['Folio', 'Recibido', 'Matricula', 'Alumno', 'Grupo', 'Tutor', 'FechaFalta', 'Motivo', 'Estado', 'Notas'];
        const esc = v => '"' + String(v || '').replace(/"/g, '""') + '"';
        const rows = exportList.map(j => [
          j.folio, formatReceivedDate(j.recibidoEl), j.matricula, j.alumno, j.grupo, j.tutor, j.fechaFalta, j.motivo, j.estado, j.notas
        ].map(esc).join(','));
        const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'registro_justificantes_esgaja.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });
      adminJustModal.addEventListener('click', (e) => { if (e.target === adminJustModal) adminJustModal.classList.add('hidden'); });

      // Gestión de Alumnos (Altas y Bajas)
      function escapeHtml(str) {
        return String(str ?? '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      const adminAlumModal = document.getElementById('admin-alumnos-modal');
      const GEN_YEAR_BY_GRADE = { '1°': '26', '2°': '25', '3°': '24' };

      function generateTutorCode() {
        return 'TUT-' + Math.floor(1000 + Math.random() * 9000);
      }

      function generateNextMatricula(grado) {
        const yr = GEN_YEAR_BY_GRADE[grado] || '26';
        const prefix = `ALUM-${yr}-`;
        let maxNum = 0;
        studentsDirectory.forEach(s => {
          const m = String(s.matricula || '').toUpperCase().match(new RegExp(`^ALUM-${yr}-(\\d+)$`));
          if (m) {
            const n = parseInt(m[1], 10);
            if (n > maxNum) maxNum = n;
          }
        });
        return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
      }

      function refreshNewAlumnoDefaults() {
        const gradoEl = document.getElementById('new-alum-grado');
        const matEl = document.getElementById('new-alum-matricula');
        const codEl = document.getElementById('new-alum-codigo');
        if (gradoEl && matEl) matEl.value = generateNextMatricula(gradoEl.value);
        if (codEl && !codEl.value.trim()) codEl.value = generateTutorCode();
      }

      function renderAdminAlumnos() {
        const total = studentsDirectory.length;
        const activeCount = studentsDirectory.filter(s => s.activo !== false).length;
        const inactiveCount = total - activeCount;

        document.getElementById('alum-stat-total').textContent = String(total);
        document.getElementById('alum-stat-active').textContent = String(activeCount);
        document.getElementById('alum-stat-inactive').textContent = String(inactiveCount);

        const q = (document.getElementById('admin-alum-search').value || '').trim().toLowerCase();
        const stFilter = document.getElementById('admin-alum-status-filter').value;
        const grpFilter = document.getElementById('admin-alum-group-filter').value;

        const filtered = studentsDirectory.filter(s => {
          const isAct = s.activo !== false;
          if (stFilter === 'Activos' && !isAct) return false;
          if (stFilter === 'Bajas' && isAct) return false;
          if (grpFilter !== 'Todos' && s.grupo !== grpFilter) return false;
          if (!q) return true;
          return `${s.alumno_nombre} ${s.matricula} ${s.tutor_nombre} ${s.grupo}`.toLowerCase().includes(q);
        });

        const list = document.getElementById('admin-alum-list');
        if (filtered.length === 0) {
          list.innerHTML = '<p class="text-sm text-slate-500 text-center py-8 bg-slate-50 rounded-xl border border-slate-200">No se encontraron alumnos con esos filtros.</p>';
          return;
        }

        list.innerHTML = filtered.map(s => {
          const isAct = s.activo !== false;
          const badgeCls = isAct ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800';
          const badgeTxt = isAct ? 'Activo' : 'Baja';
          const btnCls = isAct
            ? 'bg-rose-600 hover:bg-rose-700 text-white'
            : 'bg-emerald-600 hover:bg-emerald-700 text-white';
          const btnTxt = isAct ? 'Dar de baja' : 'Reactivar';
          return `
            <div class="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="text-xs space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">${escapeHtml(s.matricula)}</span>
                  <span class="font-bold text-slate-900 text-sm">${escapeHtml(s.alumno_nombre)}</span>
                  <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">${escapeHtml(s.grupo)}</span>
                  <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${badgeCls}">${badgeTxt}</span>
                </div>
                <p class="text-slate-600">
                  <strong>Tutor:</strong> ${escapeHtml(s.tutor_nombre)} ·
                  <strong>Código:</strong> <span class="font-mono font-semibold text-slate-800">${escapeHtml(s.codigo_tutor)}</span>
                </p>
              </div>
              <button type="button" data-toggle-alumno="${escapeHtml(s.matricula)}" class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${btnCls}">
                ${btnTxt}
              </button>
            </div>
          `;
        }).join('');

        list.querySelectorAll('[data-toggle-alumno]').forEach(btn => {
          btn.addEventListener('click', async () => {
            const mat = btn.getAttribute('data-toggle-alumno');
            const idx = studentsDirectory.findIndex(s => s.matricula === mat);
            if (idx === -1) return;
            const nextActivo = studentsDirectory[idx].activo === false;
            if (sb) {
              const { error } = await sb.from('tutores_alumnos').update({ activo: nextActivo }).eq('matricula', mat);
              if (error) {
                showInfoToast('Error al actualizar', error.message || 'Verifica las políticas RLS en Supabase.');
                return;
              }
            }
            studentsDirectory[idx].activo = nextActivo;
            saveState(STORAGE_KEYS.students, studentsDirectory);
            renderAdminAlumnos();
            showInfoToast(
              nextActivo ? 'Alumno reactivado' : 'Alumno dado de baja',
              `${studentsDirectory[idx].alumno_nombre} (${mat}) ahora está ${nextActivo ? 'Activo' : 'en Baja'}.`
            );
          });
        });
      }

      document.getElementById('open-admin-alumnos-btn').addEventListener('click', async () => {
        if (!currentAdmin) return openAdminAction();
        if (sb) await syncFromSupabase();
        document.getElementById('new-alum-codigo').value = generateTutorCode();
        refreshNewAlumnoDefaults();
        document.getElementById('new-alum-result').classList.add('hidden');
        document.getElementById('new-alum-error').classList.add('hidden');
        renderAdminAlumnos();
        adminAlumModal.classList.remove('hidden');
        if (window.lucide) window.lucide.createIcons();
      });

      document.getElementById('close-admin-alum-modal').addEventListener('click', () => adminAlumModal.classList.add('hidden'));
      adminAlumModal.addEventListener('click', (e) => { if (e.target === adminAlumModal) adminAlumModal.classList.add('hidden'); });
      document.getElementById('new-alum-grado').addEventListener('change', refreshNewAlumnoDefaults);
      document.getElementById('regen-tutor-code-btn').addEventListener('click', () => {
        document.getElementById('new-alum-codigo').value = generateTutorCode();
      });
      document.getElementById('admin-alum-search').addEventListener('input', renderAdminAlumnos);
      document.getElementById('admin-alum-status-filter').addEventListener('change', renderAdminAlumnos);
      document.getElementById('admin-alum-group-filter').addEventListener('change', renderAdminAlumnos);

      document.getElementById('add-alumno-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = document.getElementById('new-alum-error');
        const resEl = document.getElementById('new-alum-result');
        errEl.classList.add('hidden');
        resEl.classList.add('hidden');

        const nombre = document.getElementById('new-alum-nombre').value.trim();
        const grado = document.getElementById('new-alum-grado').value;
        const grupoLetra = document.getElementById('new-alum-grupo').value;
        const grupo = `${grado} ${grupoLetra}`;
        const tutorRaw = document.getElementById('new-alum-tutor').value.trim();
        const tutor = tutorRaw || `Tutor de ${nombre}`;
        const matricula = document.getElementById('new-alum-matricula').value.trim().toUpperCase();
        const codigo = document.getElementById('new-alum-codigo').value.trim().toUpperCase();

        if (!nombre || !matricula || !codigo) {
          errEl.textContent = 'Completa el nombre, matrícula y código de tutor.';
          errEl.classList.remove('hidden');
          return;
        }
        if (studentsDirectory.some(s => String(s.matricula).toUpperCase() === matricula)) {
          errEl.textContent = `La matrícula ${matricula} ya existe. Usa otro número.`;
          errEl.classList.remove('hidden');
          return;
        }

        const newRow = {
          matricula,
          codigo_tutor: codigo,
          tutor_nombre: tutor,
          alumno_nombre: nombre,
          grupo,
          activo: true
        };

        if (sb) {
          const { error } = await sb.from('tutores_alumnos').insert([newRow]);
          if (error) {
            errEl.textContent = error.message || 'No se pudo registrar en Supabase. Verifica las políticas RLS.';
            errEl.classList.remove('hidden');
            return;
          }
        }

        studentsDirectory.unshift(newRow);
        saveState(STORAGE_KEYS.students, studentsDirectory);
        e.target.reset();
        document.getElementById('new-alum-grado').value = grado;
        document.getElementById('new-alum-grupo').value = grupoLetra;
        document.getElementById('new-alum-codigo').value = generateTutorCode();
        refreshNewAlumnoDefaults();
        renderAdminAlumnos();

        resEl.innerHTML = `<strong>Alumno registrado:</strong> ${escapeHtml(nombre)} (${escapeHtml(grupo)}) · Matrícula: <span class="font-mono font-bold">${escapeHtml(matricula)}</span> · Código de tutor: <span class="font-mono font-bold">${escapeHtml(codigo)}</span>`;
        resEl.classList.remove('hidden');
      });

      document.getElementById('export-alumnos-csv-btn').addEventListener('click', () => {
        if (studentsDirectory.length === 0) {
          showInfoToast('Sin registros', 'No hay alumnos para descargar.');
          return;
        }
        const headers = ['matricula', 'codigo_tutor', 'tutor_nombre', 'alumno_nombre', 'grupo', 'activo'];
        const esc = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
        const rows = studentsDirectory.map(s => [
          s.matricula, s.codigo_tutor, s.tutor_nombre, s.alumno_nombre, s.grupo, s.activo !== false ? 'true' : 'false'
        ].map(esc).join(','));
        const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'padron_alumnos_esgaja.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });

      // Lightbox de fotos
      const photoModal = document.getElementById('photo-modal');
      document.getElementById('close-photo-modal').addEventListener('click', () => photoModal.classList.add('hidden'));
      photoModal.addEventListener('click', (e) => { if (e.target === photoModal) photoModal.classList.add('hidden'); });
    });
