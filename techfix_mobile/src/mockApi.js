const categories = [
  { id: 1, name: 'Plomberie', slug: 'plomberie', icon: 'water', description: 'Fuites, robinets et sanitaires', is_active: true, services_count: 2 },
  { id: 2, name: 'Électricité', slug: 'electricite', icon: 'flash', description: 'Installations et dépannage électrique', is_active: true, services_count: 2 },
  { id: 3, name: 'Climatisation', slug: 'climatisation', icon: 'snow', description: 'Climatisation et froid', is_active: true, services_count: 1 },
  { id: 4, name: 'Menuiserie', slug: 'menuiserie', icon: 'hammer', description: 'Bois, portes et mobilier', is_active: true, services_count: 1 },
  { id: 5, name: 'Électroménager', slug: 'electromenager', icon: 'build', description: 'Réparation des appareils de maison', is_active: true, services_count: 1 },
];

export const DEMO_ACCOUNTS = [
  { label: 'Compte client', phone: '+237690000010', password: 'techfix123', role: 'CLIENT' },
  { label: 'Artisan plombier', phone: '+237690000020', password: 'techfix123', role: 'TECHNICIAN' },
  { label: 'Artisane électricienne', phone: '+237690000030', password: 'techfix123', role: 'TECHNICIAN' },
];

const users = [
  { id: 1, username: 'marie.douala', email: 'marie@demo.techfix.cm', first_name: 'Marie', last_name: 'Manga', phone_number: '+237690000010', role: 'CLIENT', city: 'DOUALA', is_phone_verified: true },
  { id: 2, username: 'joseph.plombier', email: 'joseph@demo.techfix.cm', first_name: 'Joseph', last_name: 'Mvondo', phone_number: '+237690000020', role: 'TECHNICIAN', city: 'DOUALA', is_phone_verified: true },
  { id: 3, username: 'chantal.electricienne', email: 'chantal@demo.techfix.cm', first_name: 'Chantal', last_name: 'Tchoumi', phone_number: '+237690000030', role: 'TECHNICIAN', city: 'DOUALA', is_phone_verified: true },
  { id: 4, username: 'paul.clim', email: 'paul@demo.techfix.cm', first_name: 'Paul', last_name: 'Nkom', phone_number: '+237690000040', role: 'TECHNICIAN', city: 'YAOUNDE', is_phone_verified: true },
  { id: 5, username: 'aicha.menuisier', email: 'aicha@demo.techfix.cm', first_name: 'Aïcha', last_name: 'Bello', phone_number: '+237690000050', role: 'TECHNICIAN', city: 'DOUALA', is_phone_verified: true },
];

const techProfiles = [
  { id: 1, user_id: 2, specialty_category: 1, bio: 'Artisan plombier depuis 8 ans. Dépannage soigné, devis annoncé avant intervention.', is_cni_verified: true, city: 'DOUALA', neighborhood: 'Akwa', rating: '4.90', total_reviews: 38, is_available: true, years_of_experience: 8 },
  { id: 2, user_id: 3, specialty_category: 2, bio: 'Électricienne bâtiment, installations et mises aux normes.', is_cni_verified: true, city: 'DOUALA', neighborhood: 'Bonapriso', rating: '4.80', total_reviews: 26, is_available: true, years_of_experience: 6 },
  { id: 3, user_id: 4, specialty_category: 3, bio: 'Entretien et dépannage climatisation à Yaoundé.', is_cni_verified: true, city: 'YAOUNDE', neighborhood: 'Bastos', rating: '4.70', total_reviews: 19, is_available: true, years_of_experience: 5 },
  { id: 4, user_id: 5, specialty_category: 4, bio: 'Menuiserie sur mesure et réparation de portes.', is_cni_verified: false, city: 'DOUALA', neighborhood: 'Bonamoussadi', rating: '4.60', total_reviews: 14, is_available: true, years_of_experience: 4 },
];

const services = [
  { id: 1, category: 1, technician: 1, title: 'Recherche et réparation de fuite', base_price_xaf: '10000.00', description: 'Diagnostic et réparation des petites fuites.', is_available: true },
  { id: 2, category: 1, technician: 1, title: 'Débouchage lavabo', base_price_xaf: '7500.00', description: 'Débouchage et vérification de l’écoulement.', is_available: true },
  { id: 3, category: 2, technician: 2, title: 'Dépannage électrique', base_price_xaf: '12000.00', description: 'Diagnostic de panne et sécurisation.', is_available: true },
  { id: 4, category: 2, technician: 2, title: 'Installation prise', base_price_xaf: '8000.00', description: 'Pose d’une prise avec vérification.', is_available: true },
  { id: 5, category: 3, technician: 3, title: 'Entretien climatiseur', base_price_xaf: '18000.00', description: 'Nettoyage et vérification de l’appareil.', is_available: true },
  { id: 6, category: 4, technician: 4, title: 'Réglage porte bois', base_price_xaf: '10000.00', description: 'Réglage et petites réparations.', is_available: true },
];

const bookings = [
  { id: 501, client: 1, technician: 1, service: 1, service_title: 'Recherche et réparation de fuite', status: 'PENDING', urgency_type: 'URGENT', problem_description: 'Fuite sous l’évier de la cuisine.', scheduled_at: '2026-12-10T09:00:00Z', city: 'DOUALA', neighborhood: 'Akwa', address_details: 'Près du marché, portail vert.', estimated_cost_xaf: '10000.00', created_at: '2026-12-09T15:00:00Z' },
  { id: 500, client: 1, technician: 2, service: 3, service_title: 'Dépannage électrique', status: 'COMPLETED', urgency_type: 'PLANNED', problem_description: 'Une prise ne fonctionne plus dans le salon.', scheduled_at: '2026-12-01T10:00:00Z', city: 'DOUALA', neighborhood: 'Bonapriso', address_details: 'Immeuble derrière la pharmacie.', estimated_cost_xaf: '15000.00', created_at: '2026-11-29T10:00:00Z' },
  { id: 499, client: 1, technician: 1, service: 2, service_title: 'Débouchage lavabo', status: 'ACCEPTED', urgency_type: 'PLANNED', problem_description: 'Le lavabo de la salle de bain est bouché.', scheduled_at: '2026-12-12T08:30:00Z', city: 'DOUALA', neighborhood: 'Bonanjo', address_details: 'Résidence proche de la poste.', estimated_cost_xaf: '7500.00', created_at: '2026-12-08T11:00:00Z' },
];

const payments = [
  { id: 1, intervention: 500, transaction_reference: 'TX-CASH-DEMO500', amount_xaf: '15000.00', payment_method: 'CASH', method_display: 'Espèces (Cash on Delivery)', payment_status: 'SUCCESS', status_display: 'Succès / Payé', platform_commission_xaf: '1500.00', technician_payout_xaf: '13500.00', payer_phone_number: '+237690000010', created_at: '2026-12-01T12:00:00Z' },
];

const passwords = new Map([
  ['+237690000010', 'techfix123'],
  ['+237690000020', 'techfix123'],
  ['+237690000030', 'techfix123'],
  ['+237690000040', 'techfix123'],
  ['+237690000050', 'techfix123'],
]);
const sessions = new Map();
let nextUserId = 6;
let nextTechId = 5;
let nextServiceId = 7;
let nextBookingId = 502;
let nextPaymentId = 2;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function reject(message) {
  throw new Error(message);
}

function getSession(token) {
  const userId = sessions.get(token);
  return users.find((user) => user.id === userId);
}

function technicianForUser(userId) {
  return techProfiles.find((profile) => profile.user_id === userId);
}

function serializeProfile(profile) {
  const user = users.find((item) => item.id === profile.user_id);
  const category = categories.find((item) => item.id === profile.specialty_category);
  return {
    ...clone(profile),
    user: clone(user),
    specialty_name: category?.name || '',
    full_name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim(),
    phone_number: user?.phone_number || '',
  };
}

function serializeService(service) {
  const profile = techProfiles.find((item) => item.id === service.technician);
  const user = users.find((item) => item.id === profile?.user_id);
  const category = categories.find((item) => item.id === service.category);
  return {
    ...clone(service),
    category_name: category?.name || '',
    technician_name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim(),
    technician_city: profile?.city || '',
    technician_neighborhood: profile?.neighborhood || '',
  };
}

function serializeBooking(booking) {
  const service = services.find((item) => item.id === booking.service);
  const profile = techProfiles.find((item) => item.id === booking.technician);
  const user = users.find((item) => item.id === profile?.user_id);
  return {
    ...clone(booking),
    service_title: service?.title || booking.service_title || '',
    technician_name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim(),
  };
}

function filteredTechnicians(url) {
  const city = url.searchParams.get('city');
  const categoryId = url.searchParams.get('specialty_category');
  const availableOnly = url.searchParams.get('is_available') === 'true';
  return techProfiles
    .filter((profile) => (!city || profile.city === city))
    .filter((profile) => (!categoryId || String(profile.specialty_category) === categoryId))
    .filter((profile) => (!availableOnly || profile.is_available))
    .map(serializeProfile);
}

export async function mockApiRequest(path, { method = 'GET', token, body } = {}) {
  const url = new URL(path, 'http://techfix.mock');
  const route = url.pathname.replace(/\/$/, '') || '/';
  const currentUser = token ? getSession(token) : null;

  if (route === '/users/auth/register' && method === 'POST') {
    if (!body?.username || !body?.phone_number || !body?.password) reject('Renseignez le nom d’utilisateur, le téléphone et le mot de passe.');
    if (users.some((user) => user.phone_number === body.phone_number)) reject('Ce numéro est déjà associé à un compte.');
    if (users.some((user) => user.username === body.username)) reject('Ce nom d’utilisateur est déjà pris.');
    const user = {
      id: nextUserId++, username: body.username, email: body.email || '', first_name: body.first_name || '',
      last_name: body.last_name || '', phone_number: body.phone_number, role: body.role || 'CLIENT',
      city: body.city || 'DOUALA', is_phone_verified: false,
    };
    users.push(user);
    passwords.set(user.phone_number, body.password);
    if (user.role === 'TECHNICIAN') {
      const profile = {
        id: nextTechId++, user_id: user.id, specialty_category: null, bio: body.bio || '',
        is_cni_verified: false, city: user.city, neighborhood: body.neighborhood || 'Centre Ville',
        rating: '0.00', total_reviews: 0, is_available: true, years_of_experience: 1,
      };
      techProfiles.push(profile);
    }
    return clone(user);
  }

  if (route === '/users/auth/login' && method === 'POST') {
    const identifier = body?.phone_number || body?.username;
    const user = users.find((item) => item.phone_number === identifier || item.username === identifier);
    if (!user || passwords.get(user.phone_number) !== body?.password) reject('Numéro ou mot de passe incorrect.');
    const access = `mock-access-${user.id}-${Date.now()}`;
    sessions.set(access, user.id);
    return { access, refresh: `mock-refresh-${user.id}` };
  }

  if (route === '/users/me' && method === 'GET') {
    if (!currentUser) reject('Session expirée. Connectez-vous à nouveau.');
    return clone(currentUser);
  }
  if (route === '/users/me' && method === 'PATCH') {
    if (!currentUser) reject('Connectez-vous pour modifier votre profil.');
    Object.assign(currentUser, body || {});
    return clone(currentUser);
  }

  if (route === '/services/categories' && method === 'GET') return clone(categories.filter((item) => item.is_active));
  if (route === '/users/technicians' && method === 'GET') return clone(filteredTechnicians(url));
  if (route === '/users/technicians/me' && method === 'GET') {
    if (!currentUser || currentUser.role !== 'TECHNICIAN') reject('Cette page est réservée aux artisans.');
    const profile = technicianForUser(currentUser.id);
    if (!profile) reject('Profil artisan introuvable.');
    return clone(serializeProfile(profile));
  }
  const technicianDetail = route.match(/^\/users\/technicians\/(\d+)$/);
  if (technicianDetail && method === 'GET') {
    const profile = techProfiles.find((item) => item.id === Number(technicianDetail[1]));
    if (!profile) reject('Cet artisan est introuvable.');
    return clone(serializeProfile(profile));
  }
  if (route === '/users/technicians/me' && method === 'PATCH') {
    if (!currentUser || currentUser.role !== 'TECHNICIAN') reject('Cette action est réservée aux artisans.');
    const profile = technicianForUser(currentUser.id);
    if (!profile) reject('Profil artisan introuvable.');
    Object.assign(profile, body || {});
    currentUser.city = profile.city;
    return clone(serializeProfile(profile));
  }

  if (route === '/services' && method === 'GET') {
    const categoryId = url.searchParams.get('category');
    const technicianId = url.searchParams.get('technician');
    const city = url.searchParams.get('technician__city');
    return clone(services
      .filter((item) => item.is_available)
      .filter((item) => (!technicianId || String(item.technician) === technicianId))
      .filter((item) => (!categoryId || String(item.category) === categoryId))
      .filter((item) => (!city || techProfiles.find((profile) => profile.id === item.technician)?.city === city))
      .map(serializeService));
  }
  if (route === '/services/create' && method === 'POST') {
    if (!currentUser || currentUser.role !== 'TECHNICIAN') reject('Seuls les artisans peuvent publier une prestation.');
    const profile = technicianForUser(currentUser.id);
    if (!body?.title || !body?.category || !body?.base_price_xaf) reject('Renseignez la catégorie, le nom et le tarif.');
    const service = {
      id: nextServiceId++, category: Number(body.category), technician: profile.id, title: body.title,
      base_price_xaf: String(body.base_price_xaf), description: body.description || '', is_available: true,
    };
    services.unshift(service);
    return serializeService(service);
  }

  if (route === '/bookings/my-bookings' && method === 'GET') {
    if (!currentUser) reject('Connectez-vous pour voir vos demandes.');
    const profile = technicianForUser(currentUser.id);
    return clone(bookings.filter((booking) => profile ? booking.technician === profile.id : booking.client === currentUser.id).map(serializeBooking));
  }
  if (route === '/bookings' && method === 'POST') {
    if (!currentUser || currentUser.role !== 'CLIENT') reject('Connectez-vous comme client pour demander une intervention.');
    const profile = techProfiles.find((item) => item.id === Number(body?.technician));
    if (!profile) reject('Cet artisan n’est plus disponible.');
    if (!body?.problem_description || !body?.neighborhood || !body?.scheduled_at) reject('La description, le quartier et le créneau sont obligatoires.');
    const service = services.find((item) => item.id === Number(body.service));
    const booking = {
      id: nextBookingId++, client: currentUser.id, technician: profile.id, service: service?.id || null,
      service_title: service?.title || '', status: 'PENDING', urgency_type: body.urgency_type || 'URGENT',
      problem_description: body.problem_description, scheduled_at: body.scheduled_at, city: body.city || currentUser.city,
      neighborhood: body.neighborhood, address_details: body.address_details || '',
      estimated_cost_xaf: String(body.estimated_cost_xaf || service?.base_price_xaf || '5000'),
      created_at: new Date().toISOString(),
    };
    bookings.unshift(booking);
    return clone(serializeBooking(booking));
  }
  const bookingDetail = route.match(/^\/bookings\/(\d+)$/);
  const bookingStatus = route.match(/^\/bookings\/(\d+)\/status$/);
  if (bookingDetail && method === 'GET') {
    if (!currentUser) reject('Connectez-vous pour voir cette demande.');
    const booking = bookings.find((item) => item.id === Number(bookingDetail[1]));
    const profile = technicianForUser(currentUser.id);
    if (!booking || (booking.client !== currentUser.id && booking.technician !== profile?.id)) reject('Cette demande est introuvable.');
    return clone(serializeBooking(booking));
  }
  if (bookingStatus && method === 'PATCH') {
    if (!currentUser || currentUser.role !== 'TECHNICIAN') reject('Connectez-vous comme artisan pour changer le statut.');
    const profile = technicianForUser(currentUser.id);
    const booking = bookings.find((item) => item.id === Number(bookingStatus[1]) && item.technician === profile?.id);
    if (!booking) reject('Cette mission ne vous est pas attribuée.');
    if (!['ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].includes(body?.status)) reject('Statut de mission invalide.');
    booking.status = body.status;
    return { message: 'Statut mis à jour.', intervention: clone(serializeBooking(booking)) };
  }

  if (route === '/payments/history' && method === 'GET') {
    if (!currentUser) reject('Connectez-vous pour voir vos paiements.');
    const profile = technicianForUser(currentUser.id);
    const visibleBookingIds = new Set(bookings
      .filter((booking) => profile ? booking.technician === profile.id : booking.client === currentUser.id)
      .map((booking) => booking.id));
    return clone(payments.filter((payment) => visibleBookingIds.has(payment.intervention)));
  }
  if (route === '/payments/initiate' && method === 'POST') {
    if (!currentUser || currentUser.role !== 'CLIENT') reject('Seul le client associé à la demande peut payer.');
    const booking = bookings.find((item) => item.id === Number(body?.intervention_id) && item.client === currentUser.id);
    if (!booking) reject('Demande de dépannage introuvable.');
    if (!['CASH', 'MTN_MOMO', 'ORANGE_MONEY'].includes(body?.payment_method)) reject('Moyen de paiement invalide.');
    let transaction = payments.find((item) => item.intervention === booking.id);
    const methodLabels = { CASH: 'Espèces (Cash on Delivery)', MTN_MOMO: 'MTN Mobile Money', ORANGE_MONEY: 'Orange Money' };
    const status = body.payment_method === 'CASH' ? 'SUCCESS' : 'PENDING';
    if (!transaction) {
      const amount = Number(booking.estimated_cost_xaf);
      transaction = {
        id: nextPaymentId++, intervention: booking.id,
        transaction_reference: `TX-${body.payment_method.slice(0, 4)}-DEMO${booking.id}`,
        amount_xaf: booking.estimated_cost_xaf, payment_method: body.payment_method,
        method_display: methodLabels[body.payment_method], payment_status: status,
        status_display: status === 'SUCCESS' ? 'Succès / Payé' : 'En attente',
        platform_commission_xaf: (amount * 0.1).toFixed(2), technician_payout_xaf: (amount * 0.9).toFixed(2),
        payer_phone_number: body.payer_phone_number || currentUser.phone_number, created_at: new Date().toISOString(),
      };
      payments.unshift(transaction);
    } else {
      transaction.payment_method = body.payment_method;
      transaction.method_display = methodLabels[body.payment_method];
      transaction.payment_status = status;
      transaction.status_display = status === 'SUCCESS' ? 'Succès / Payé' : 'En attente';
      transaction.payer_phone_number = body.payer_phone_number || currentUser.phone_number;
    }
    return { message: `Paiement simulé via ${transaction.method_display}.`, transaction: clone(transaction) };
  }

  reject(`Route de démonstration non définie : ${method} ${route}`);
}
