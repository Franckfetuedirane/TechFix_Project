import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { API_MODE, apiRequest, unwrapList } from './src/api';
import { DEMO_ACCOUNTS } from './src/mockApi';

const C = {
  ink: '#18352D',
  forest: '#23644A',
  leaf: '#DDEBDD',
  kola: '#F1C453',
  clay: '#D96F53',
  paper: '#FBF8EF',
  white: '#FFFFFF',
  muted: '#718078',
  line: '#E8E4D9',
  pale: '#F1EEE4',
  danger: '#A9473B',
};

const CITIES = [
  ['DOUALA', 'Douala'],
  ['YAOUNDE', 'Yaoundé'],
  ['BAFOUSSAM', 'Bafoussam'],
  ['GAROUA', 'Garoua'],
  ['BAMENDA', 'Bamenda'],
];

const CATEGORY_MARKS = ['✳', '⌁', '◉', '⌂', '❄', '⚡'];
const TOKEN_KEY = 'techfix.access';
let memoryToken = null;

async function readToken() {
  if (Platform.OS === 'web') return globalThis.localStorage?.getItem(TOKEN_KEY) || null;
  return memoryToken;
}

async function writeToken(token) {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(TOKEN_KEY, token);
    return;
  }
  memoryToken = token;
}

async function clearToken() {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.removeItem(TOKEN_KEY);
    return;
  }
  memoryToken = null;
}

function cityName(code) {
  return CITIES.find(([value]) => value === code)?.[1] || code || 'Douala';
}

function money(value) {
  const amount = Number(value || 0);
  return `${new Intl.NumberFormat('fr-CM', { maximumFractionDigits: 0 }).format(amount)} F`;
}

function initials(name = 'TechFix') {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
}

function Button({ children, onPress, variant = 'primary', disabled = false, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'quiet' && styles.buttonQuiet,
        variant === 'danger' && styles.buttonDanger,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
        style,
      ]}
    >
      <Text style={[styles.buttonText, variant !== 'primary' && variant !== 'danger' && styles.buttonSecondaryText]}>{children}</Text>
    </Pressable>
  );
}

function Field({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, multiline, autoCapitalize = 'none' }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9A9F96"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        multiline={multiline}
        autoCapitalize={autoCapitalize}
        style={[styles.input, multiline && styles.inputMultiline]}
      />
    </View>
  );
}

function ChoiceRow({ items, value, onChange, compact = false }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.choiceRow}>
      {items.map(([key, label]) => (
        <Pressable key={key} onPress={() => onChange(key)} style={[styles.choice, compact && styles.choiceCompact, value === key && styles.choiceSelected]}>
          <Text style={[styles.choiceText, value === key && styles.choiceTextSelected]}>{label}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function TechCard({ item, onPress }) {
  const name = item.full_name || 'Artisan TechFix';
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.techCard, pressed && styles.cardPressed]}>
      <View style={styles.avatar}><Text style={styles.avatarText}>{initials(name)}</Text></View>
      <View style={styles.techInfo}>
        <View style={styles.techTitleLine}>
          <Text style={styles.techName} numberOfLines={1}>{name}</Text>
          {item.is_cni_verified ? <Text style={styles.verified}>✓ vérifié</Text> : null}
        </View>
        <Text style={styles.techSpecialty} numberOfLines={1}>{item.specialty_name || 'Dépannage général'}</Text>
        <Text style={styles.techMeta}>{item.neighborhood || 'Quartier à confirmer'} · {cityName(item.city)}</Text>
        <View style={styles.ratingLine}>
          <Text style={styles.rating}>★ {Number(item.rating || 0).toFixed(1)}</Text>
          <Text style={styles.ratingCount}>({item.total_reviews || 0} avis)</Text>
          {item.is_available ? <Text style={styles.available}>Disponible</Text> : null}
        </View>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

export default function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [tab, setTab] = useState('discover');
  const [page, setPage] = useState('main');
  const [city, setCity] = useState('DOUALA');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [categories, setCategories] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [techProfile, setTechProfile] = useState(null);
  const [techServices, setTechServices] = useState([]);
  const [selectedTech, setSelectedTech] = useState(null);
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [registerRole, setRegisterRole] = useState('CLIENT');
  const [form, setForm] = useState({
    phone: '', password: '', username: '', firstName: '', lastName: '', email: '',
    neighborhood: '', bio: '', problem: '', address: '', payerPhone: '',
  });
  const [urgency, setUrgency] = useState('URGENT');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [serviceForm, setServiceForm] = useState({ title: '', price: '', description: '', category: '' });

  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }));
  const isTechnician = user?.role === 'TECHNICIAN';
  const displayName = user?.first_name || user?.username || 'Bienvenue';

  const run = useCallback(async (task, success) => {
    setBusy(true);
    setError('');
    try {
      const result = await task();
      if (success) success(result);
      return result;
    } catch (caught) {
      setError(caught.message || 'Une erreur est survenue.');
      return null;
    } finally {
      setBusy(false);
    }
  }, []);

  const loadMainData = useCallback(async (activeToken, activeUser, activeCity = city, activeCategory = categoryId) => {
    const role = activeUser?.role;
    if (role === 'TECHNICIAN') {
      const profile = await apiRequest('/users/technicians/me/', { token: activeToken });
      const [jobData, paymentData, categoryData, serviceData] = await Promise.all([
        apiRequest('/bookings/my-bookings/', { token: activeToken }),
        apiRequest('/payments/history/', { token: activeToken }),
        apiRequest('/services/categories/'),
        apiRequest(`/services/?technician=${profile.id}`, { token: activeToken }),
      ]);
      setTechProfile(profile);
      setForm((current) => ({
        ...current,
        neighborhood: current.neighborhood || profile.neighborhood || '',
        bio: current.bio || profile.bio || '',
        profileCategory: current.profileCategory || (profile.specialty_category ? String(profile.specialty_category) : ''),
      }));
      setBookings(unwrapList(jobData));
      setPayments(unwrapList(paymentData));
      setCategories(unwrapList(categoryData));
      setTechServices(unwrapList(serviceData));
      return;
    }
    const [categoryData, techData, bookingData, paymentData] = await Promise.all([
      apiRequest('/services/categories/'),
      apiRequest(`/users/technicians/?city=${encodeURIComponent(activeCity)}&is_available=true${activeCategory !== 'all' ? `&specialty_category=${encodeURIComponent(activeCategory)}` : ''}`),
      apiRequest('/bookings/my-bookings/', { token: activeToken }),
      apiRequest('/payments/history/', { token: activeToken }),
    ]);
    setCategories(unwrapList(categoryData));
    setTechnicians(unwrapList(techData));
    setBookings(unwrapList(bookingData));
    setPayments(unwrapList(paymentData));
  }, [city, categoryId]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const savedToken = await readToken();
        if (!savedToken) return;
        const currentUser = await apiRequest('/users/me/', { token: savedToken });
        if (!active) return;
        setToken(savedToken);
        setUser(currentUser);
        setCity(currentUser.city || 'DOUALA');
        await loadMainData(savedToken, currentUser, currentUser.city || 'DOUALA');
      } catch {
        await clearToken();
      } finally {
        if (active) setBooting(false);
      }
    })();
    return () => { active = false; };
  }, [loadMainData]);

  useEffect(() => {
    if (token && user && page === 'main' && !isTechnician) {
      run(() => apiRequest(`/users/technicians/?city=${encodeURIComponent(city)}&is_available=true${categoryId !== 'all' ? `&specialty_category=${encodeURIComponent(categoryId)}` : ''}`), (data) => setTechnicians(unwrapList(data)));
    }
  }, [city, categoryId, token, user, page, isTechnician, run]);

  const visibleTechnicians = useMemo(() => technicians.filter((technician) => {
    const query = search.trim().toLocaleLowerCase();
    const matchesText = !query || [technician.full_name, technician.specialty_name, technician.neighborhood]
      .filter(Boolean).some((value) => value.toLocaleLowerCase().includes(query));
    return matchesText;
  }), [technicians, search, categoryId]);

  const authenticate = async () => {
    const phone = form.phone.trim();
    if (!phone || !form.password) {
      setError('Saisissez votre numéro de téléphone et votre mot de passe.');
      return;
    }
    await run(async () => {
      let access;
      let currentUser;
      if (authMode === 'register') {
        const registration = await apiRequest('/users/auth/register/', {
          method: 'POST',
          body: {
            username: form.username.trim(),
            email: form.email.trim(),
            phone_number: phone,
            password: form.password,
            first_name: form.firstName.trim(),
            last_name: form.lastName.trim(),
            role: registerRole,
            city,
            ...(registerRole === 'TECHNICIAN' ? { neighborhood: form.neighborhood.trim(), bio: form.bio.trim() } : {}),
          },
        });
        void registration;
      }
      const auth = await apiRequest('/users/auth/login/', {
        method: 'POST',
        body: { phone_number: phone, password: form.password },
      });
      access = auth.access;
      currentUser = await apiRequest('/users/me/', { token: access });
      await writeToken(access);
      setToken(access);
      setUser(currentUser);
      setCity(currentUser.city || city);
      setTab(currentUser.role === 'TECHNICIAN' ? 'jobs' : 'discover');
      setPage('main');
      await loadMainData(access, currentUser, currentUser.city || city);
    });
  };

  const openTechnician = async (technician) => {
    setSelectedTech(technician);
    setSelectedService(null);
    setPage('technician');
    await run(() => apiRequest(`/services/?technician=${technician.id}`), (data) => setServices(unwrapList(data)));
  };

  const createBooking = async () => {
    if (!form.problem.trim() || !form.neighborhood.trim()) {
      setError('Décrivez le problème et indiquez votre quartier.');
      return;
    }
    const scheduled = new Date(Date.now() + (urgency === 'URGENT' ? 45 : 24 * 60) * 60 * 1000);
    const estimatedCost = selectedService?.base_price_xaf || '5000';
    const created = await run(() => apiRequest('/bookings/', {
      method: 'POST',
      token,
      body: {
        technician: selectedTech.id,
        ...(selectedService ? { service: selectedService.id } : {}),
        urgency_type: urgency,
        problem_description: form.problem.trim(),
        scheduled_at: scheduled.toISOString(),
        city,
        neighborhood: form.neighborhood.trim(),
        address_details: form.address.trim(),
        estimated_cost_xaf: String(estimatedCost),
      },
    }));
    if (created) {
      setSelectedBooking(created);
      setPage('payment');
    }
  };

  const initiatePayment = async () => {
    if (!selectedBooking?.id) return;
    const data = await run(() => apiRequest('/payments/initiate/', {
      method: 'POST',
      token,
      body: {
        intervention_id: selectedBooking.id,
        payment_method: paymentMethod,
        ...(paymentMethod !== 'CASH' && form.payerPhone.trim() ? { payer_phone_number: form.payerPhone.trim() } : {}),
      },
    }));
    if (data) {
      setPayments((current) => [data.transaction, ...current.filter((item) => item.id !== data.transaction.id)]);
      setBookings((current) => [selectedBooking, ...current.filter((item) => item.id !== selectedBooking.id)]);
      setPage('main');
      setTab('bookings');
    }
  };

  const updateBookingStatus = async (booking, nextStatus) => {
    await run(() => apiRequest(`/bookings/${booking.id}/status/`, {
      method: 'PATCH', token, body: { status: nextStatus },
    }), async () => {
      const [jobData, paymentData] = await Promise.all([
        apiRequest('/bookings/my-bookings/', { token }),
        apiRequest('/payments/history/', { token }),
      ]);
      setBookings(unwrapList(jobData));
      setPayments(unwrapList(paymentData));
    });
  };

  const logout = async () => {
    await clearToken();
    setToken(null);
    setUser(null);
    setBookings([]);
    setPayments([]);
    setTab('discover');
    setPage('main');
  };

  const refresh = async () => {
    if (isTechnician) {
      await run(() => loadMainData(token, user));
    } else {
      await run(() => loadMainData(token, user, city));
    }
  };

  const saveTechnicianProfile = async () => {
    const profileUpdate = await run(() => apiRequest('/users/technicians/me/', {
      method: 'PATCH', token,
      body: {
        city,
        neighborhood: form.neighborhood.trim(),
        bio: form.bio.trim(),
        specialty_category: form.profileCategory || null,
      },
    }));
    if (!profileUpdate) return;
    const userUpdate = await run(() => apiRequest('/users/me/', { method: 'PATCH', token, body: { city } }));
    if (userUpdate) {
      setUser(userUpdate);
      setTechProfile(profileUpdate);
    }
  };

  const createService = async () => {
    const title = serviceForm.title.trim();
    if (!title || !serviceForm.category || !serviceForm.price.trim()) {
      setError('Choisissez un métier et renseignez le nom et le tarif de la prestation.');
      return;
    }
    const created = await run(() => apiRequest('/services/create/', {
      method: 'POST', token,
      body: {
        title,
        category: Number(serviceForm.category),
        base_price_xaf: serviceForm.price.trim(),
        description: serviceForm.description.trim(),
      },
    }));
    if (created) {
      setTechServices((current) => [created, ...current]);
      setServiceForm({ title: '', price: '', description: '', category: '' });
    }
  };

  const navTo = (nextTab) => {
    setPage('main');
    setTab(nextTab);
    setError('');
  };

  const header = (
    <View style={styles.topBar}>
      <View style={styles.brandLockup}>
        <View style={styles.brandMark}><Text style={styles.brandMarkText}>T</Text><View style={styles.brandDot} /></View>
        <View>
          <Text style={styles.brandName}>techfix</Text>
          <Text style={styles.brandSub}>LE BON GESTE, PRÈS DE CHEZ VOUS</Text>
        </View>
      </View>
      {user ? (
        <Pressable onPress={() => navTo('profile')} style={styles.locationPill}>
          <Text style={styles.locationIcon}>⌖</Text><Text style={styles.locationText}>{cityName(city)}</Text>
        </Pressable>
      ) : <Text style={styles.flagNote}>{API_MODE === 'mock' ? 'MODE DÉMO · 237' : '237 · CM'}</Text>}
    </View>
  );

  const renderAuth = () => (
    <ScrollView contentContainerStyle={styles.authPage} keyboardShouldPersistTaps="handled">
      <View style={styles.authHero}>
        <View style={styles.sunStamp}><Text style={styles.sunStampText}>237</Text></View>
        <Text style={styles.eyebrow}>Dépannage de confiance</Text>
        <Text style={styles.authTitle}>{authMode === 'login' ? 'Votre maison entre de bonnes mains.' : 'Bienvenue dans le réseau.'}</Text>
        <Text style={styles.authIntro}>Des artisans de votre ville, des prix en FCFA, un contact direct et clair.</Text>
      </View>
      <View style={styles.authForm}>
        <View style={styles.authTabs}>
          <Pressable onPress={() => { setAuthMode('login'); setError(''); }} style={[styles.authTab, authMode === 'login' && styles.authTabActive]}><Text style={[styles.authTabText, authMode === 'login' && styles.authTabTextActive]}>Connexion</Text></Pressable>
          <Pressable onPress={() => { setAuthMode('register'); setError(''); }} style={[styles.authTab, authMode === 'register' && styles.authTabActive]}><Text style={[styles.authTabText, authMode === 'register' && styles.authTabTextActive]}>Créer un compte</Text></Pressable>
        </View>
        {authMode === 'register' ? (
          <>
            <Text style={styles.sectionLabel}>JE REJOINS COMME</Text>
            <ChoiceRow items={[["CLIENT", 'Client'], ["TECHNICIAN", 'Artisan']]} value={registerRole} onChange={setRegisterRole} compact />
            <View style={styles.twoFields}>
              <View style={styles.halfField}><Field label="Prénom" value={form.firstName} onChangeText={(value) => setField('firstName', value)} placeholder="Amina" autoCapitalize="words" /></View>
              <View style={styles.halfField}><Field label="Nom" value={form.lastName} onChangeText={(value) => setField('lastName', value)} placeholder="Manga" autoCapitalize="words" /></View>
            </View>
            <Field label="Nom d’utilisateur" value={form.username} onChangeText={(value) => setField('username', value)} placeholder="amina237" />
            <Field label="Adresse e-mail" value={form.email} onChangeText={(value) => setField('email', value)} placeholder="vous@exemple.cm" keyboardType="email-address" />
            {registerRole === 'TECHNICIAN' ? <>
              <Field label="Votre quartier" value={form.neighborhood} onChangeText={(value) => setField('neighborhood', value)} placeholder="Bonamoussadi, Akwa…" autoCapitalize="words" />
              <Field label="Votre savoir-faire" value={form.bio} onChangeText={(value) => setField('bio', value)} placeholder="Électricité, plomberie…" multiline />
            </> : null}
            <Text style={styles.fieldLabel}>Votre ville</Text>
            <ChoiceRow items={CITIES} value={city} onChange={setCity} compact />
          </>
        ) : null}
        <Field label="Téléphone" value={form.phone} onChangeText={(value) => setField('phone', value)} placeholder="6XX XX XX XX" keyboardType="phone-pad" />
        <Field label="Mot de passe" value={form.password} onChangeText={(value) => setField('password', value)} placeholder="6 caractères minimum" secureTextEntry />
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <Button onPress={authenticate} disabled={busy}>{busy ? 'Un instant…' : authMode === 'login' ? 'Entrer dans TechFix  →' : 'Créer mon compte  →'}</Button>
        <Text style={styles.authFoot}>Votre numéro reste votre identifiant de connexion.</Text>
        {authMode === 'login' && API_MODE === 'mock' ? (
          <View style={styles.demoPanel}>
            <View style={styles.demoPanelHead}><Text style={styles.demoTitle}>Comptes de démonstration</Text><Text style={styles.demoBadge}>HORS LIGNE</Text></View>
            <Text style={styles.demoHint}>Sélectionnez un profil, puis connectez-vous. Mot de passe : techfix123</Text>
            {DEMO_ACCOUNTS.map((account) => (
              <Pressable key={account.phone} onPress={() => { setField('phone', account.phone); setField('password', account.password); setError(''); }} style={styles.demoAccount}>
                <View><Text style={styles.demoAccountName}>{account.label}</Text><Text style={styles.demoAccountPhone}>{account.phone}</Text></View>
                <Text style={styles.demoArrow}>→</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </ScrollView>
  );

  const renderDiscover = () => (
    <ScrollView contentContainerStyle={styles.pageContent} keyboardShouldPersistTaps="handled" refreshing={busy} onRefresh={refresh}>
      <View style={styles.welcomeBand}>
        <Text style={styles.eyebrow}>BONJOUR {displayName.toLocaleUpperCase()}</Text>
        <Text style={styles.welcomeTitle}>Un souci à la maison ?</Text>
        <Text style={styles.welcomeText}>On connaît quelqu’un de compétent dans votre quartier.</Text>
        <View style={styles.searchBox}><Text style={styles.searchGlyph}>⌕</Text><TextInput value={search} onChangeText={setSearch} placeholder="Plombier, Akwa, clim…" placeholderTextColor="#738179" style={styles.searchInput} /></View>
      </View>
      <View style={styles.cityHeader}><Text style={styles.sectionTitle}>Votre ville</Text><Text style={styles.localHint}>AU CAMEROUN</Text></View>
      <ChoiceRow items={CITIES} value={city} onChange={setCity} compact />
      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Quel dépannage ?</Text><Text style={styles.sectionNote}>Choisir un métier</Text></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
        <Pressable onPress={() => setCategoryId('all')} style={[styles.categoryTile, categoryId === 'all' && styles.categoryTileSelected]}>
          <Text style={styles.categoryMark}>✳</Text><Text style={[styles.categoryName, categoryId === 'all' && styles.categoryNameSelected]}>Tout voir</Text>
        </Pressable>
        {categories.map((category, index) => (
          <Pressable key={category.id} onPress={() => setCategoryId(String(category.id))} style={[styles.categoryTile, String(category.id) === categoryId && styles.categoryTileSelected]}>
            <Text style={styles.categoryMark}>{CATEGORY_MARKS[index % CATEGORY_MARKS.length]}</Text>
            <Text numberOfLines={1} style={[styles.categoryName, String(category.id) === categoryId && styles.categoryNameSelected]}>{category.name}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Les pros du coin</Text><Text style={styles.resultCount}>{visibleTechnicians.length} artisan{visibleTechnicians.length === 1 ? '' : 's'}</Text></View>
      {busy && !technicians.length ? <ActivityIndicator color={C.forest} style={styles.loader} /> : null}
      {!busy && !visibleTechnicians.length ? <EmptyState title="Pas encore de profil ici" text="Changez de ville ou revenez bientôt : le réseau TechFix s’agrandit." /> : null}
      {visibleTechnicians.map((technician) => <TechCard key={technician.id} item={technician} onPress={() => openTechnician(technician)} />)}
      <View style={styles.localRibbon}><Text style={styles.ribbonMark}>✦</Text><View style={styles.ribbonCopy}><Text style={styles.ribbonTitle}>Le savoir-faire du quartier</Text><Text style={styles.ribbonText}>Des artisans camerounais, vérifiés et proches de vous.</Text></View></View>
    </ScrollView>
  );

  const renderTechnician = () => {
    const name = selectedTech?.full_name || 'Artisan TechFix';
    return (
      <ScrollView contentContainerStyle={styles.pageContent}>
        <Button variant="quiet" onPress={() => setPage('main')} style={styles.backButton}>‹  Retour aux artisans</Button>
        <View style={styles.profileHero}>
          <View style={[styles.avatar, styles.largeAvatar]}><Text style={[styles.avatarText, styles.largeAvatarText]}>{initials(name)}</Text></View>
          <Text style={styles.profileName}>{name}</Text>
          <Text style={styles.profileTrade}>{selectedTech?.specialty_name || 'Dépannage général'}</Text>
          <Text style={styles.profilePlace}>⌖  {selectedTech?.neighborhood || 'Quartier'} · {cityName(selectedTech?.city)}</Text>
          <Text style={styles.profileRating}>★ {Number(selectedTech?.rating || 0).toFixed(1)}  <Text style={styles.ratingCount}>({selectedTech?.total_reviews || 0} avis)</Text></Text>
          {selectedTech?.is_cni_verified ? <Text style={styles.verifiedBadge}>✓ Identité vérifiée</Text> : null}
        </View>
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Prestations & tarifs</Text><Text style={styles.sectionNote}>en FCFA</Text></View>
        {services.map((service) => (
          <Pressable key={service.id} onPress={() => setSelectedService(service)} style={[styles.serviceRow, selectedService?.id === service.id && styles.serviceRowSelected]}>
            <View style={styles.serviceIcon}><Text style={styles.serviceIconText}>⌂</Text></View>
            <View style={styles.serviceCopy}><Text style={styles.serviceTitle}>{service.title}</Text><Text style={styles.serviceDescription} numberOfLines={2}>{service.description || service.category_name || 'Intervention sur devis'}</Text></View>
            <View style={styles.servicePrice}><Text style={styles.priceAmount}>{money(service.base_price_xaf)}</Text><Text style={styles.priceLabel}>dès</Text></View>
          </Pressable>
        ))}
        {!busy && !services.length ? <EmptyState title="Tarif sur demande" text="Vous pourrez préciser le besoin avant de confirmer la demande." /> : null}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <Button onPress={() => { setForm((current) => ({ ...current, problem: '', address: '', neighborhood: selectedTech?.neighborhood || '' })); setPage('booking'); }}>Demander une intervention  →</Button>
        <Text style={styles.softNote}>Pas de paiement avant validation du rendez-vous.</Text>
      </ScrollView>
    );
  };

  const renderBooking = () => (
    <ScrollView contentContainerStyle={styles.pageContent} keyboardShouldPersistTaps="handled">
      <Button variant="quiet" onPress={() => setPage('technician')} style={styles.backButton}>‹  Profil artisan</Button>
      <Text style={styles.eyebrow}>NOUVELLE DEMANDE</Text>
      <Text style={styles.pageTitle}>Dites-nous ce qui se passe.</Text>
      <Text style={styles.pageIntro}>Votre demande sera envoyée à {selectedTech?.full_name || 'l’artisan'}.</Text>
      <Text style={styles.fieldLabel}>Quand avez-vous besoin d’aide ?</Text>
      <ChoiceRow items={[["URGENT", 'Maintenant · urgent'], ["PLANNED", 'Planifier demain']]} value={urgency} onChange={setUrgency} compact />
      {selectedService ? <View style={styles.selectedService}><Text style={styles.selectedServiceText}>{selectedService.title} · {money(selectedService.base_price_xaf)}</Text></View> : null}
      <Field label="Décrivez la panne" value={form.problem} onChangeText={(value) => setField('problem', value)} placeholder="Ex. : le robinet fuit sous l’évier…" multiline />
      <Field label="Quartier" value={form.neighborhood} onChangeText={(value) => setField('neighborhood', value)} placeholder="Ex. : Akwa, Bonapriso, Bastos…" autoCapitalize="words" />
      <Field label="Repère / adresse" value={form.address} onChangeText={(value) => setField('address', value)} placeholder="Près de la pharmacie, portail vert…" multiline />
      <View style={styles.costLine}><Text style={styles.costLabel}>Estimation de départ</Text><Text style={styles.costValue}>{money(selectedService?.base_price_xaf || 5000)}</Text></View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <Button onPress={createBooking} disabled={busy}>{busy ? 'Envoi…' : 'Envoyer la demande  →'}</Button>
      <Text style={styles.softNote}>Le tarif final est à confirmer avec l’artisan avant intervention.</Text>
    </ScrollView>
  );

  const renderPayment = () => (
    <ScrollView contentContainerStyle={styles.pageContent}>
      <View style={styles.successSeal}><Text style={styles.successSealText}>✓</Text></View>
      <Text style={styles.eyebrow}>DEMANDE #{selectedBooking?.id || ''}</Text>
      <Text style={styles.pageTitle}>C’est transmis.</Text>
      <Text style={styles.pageIntro}>Votre artisan doit confirmer le rendez-vous. Choisissez comment vous souhaitez régler.</Text>
      <View style={styles.paymentTotal}><Text style={styles.paymentTotalLabel}>Montant estimé</Text><Text style={styles.paymentTotalAmount}>{money(selectedBooking?.estimated_cost_xaf)}</Text></View>
      <Text style={styles.fieldLabel}>MOYEN DE PAIEMENT</Text>
      <View style={styles.paymentOptions}>
        {[["CASH", 'Espèces', 'À la fin de l’intervention'], ["MTN_MOMO", 'MTN MoMo', 'Numéro Mobile Money'], ["ORANGE_MONEY", 'Orange Money', 'Numéro Orange Money']].map(([key, title, caption]) => (
          <Pressable key={key} onPress={() => setPaymentMethod(key)} style={[styles.paymentOption, paymentMethod === key && styles.paymentOptionSelected]}>
            <View style={[styles.radio, paymentMethod === key && styles.radioSelected]} />
            <View style={styles.paymentOptionCopy}><Text style={styles.paymentOptionTitle}>{title}</Text><Text style={styles.paymentOptionCaption}>{caption}</Text></View>
          </Pressable>
        ))}
      </View>
      {paymentMethod !== 'CASH' ? <>
        <Field label="Numéro de paiement" value={form.payerPhone} onChangeText={(value) => setField('payerPhone', value)} placeholder="6XX XX XX XX" keyboardType="phone-pad" />
        <View style={styles.notice}><Text style={styles.noticeText}>Le paiement opérateur n’est pas encore connecté. La transaction sera créée « en attente »; ne validez aucun code secret ici.</Text></View>
      </> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <Button onPress={initiatePayment} disabled={busy}>{busy ? 'Confirmation…' : paymentMethod === 'CASH' ? 'Confirmer, paiement en espèces' : 'Enregistrer le paiement en attente'}</Button>
      <Button variant="quiet" onPress={() => { setPage('main'); setTab('bookings'); }}>Faire cela plus tard</Button>
    </ScrollView>
  );

  const renderBookings = () => (
    <ScrollView contentContainerStyle={styles.pageContent} refreshing={busy} onRefresh={refresh}>
      <Text style={styles.eyebrow}>{isTechnician ? 'VOTRE ACTIVITÉ' : 'VOTRE SUIVI'}</Text>
      <Text style={styles.pageTitle}>{isTechnician ? 'Missions' : 'Demandes'}</Text>
      <Text style={styles.pageIntro}>{isTechnician ? 'Les demandes liées à votre savoir-faire.' : 'Vos interventions, du premier contact au règlement.'}</Text>
      {!bookings.length ? <EmptyState title="Rien à suivre pour le moment" text={isTechnician ? 'Les nouvelles demandes apparaîtront ici.' : 'Votre prochaine demande de dépannage apparaîtra ici.'} action={!isTechnician ? 'Trouver un artisan' : null} onAction={() => navTo('discover')} /> : null}
      {bookings.map((booking) => {
        const payment = payments.find((item) => item.intervention === booking.id);
        return (
          <View key={booking.id} style={styles.bookingCard}>
            <View style={styles.bookingTop}><Text style={styles.bookingId}>DEMANDE #{booking.id}</Text><StatusPill value={booking.status} /></View>
            <Text style={styles.bookingProblem} numberOfLines={2}>{booking.problem_description}</Text>
            <Text style={styles.bookingMeta}>{booking.service_title || 'Intervention'} · {booking.neighborhood}, {cityName(booking.city)}</Text>
            <View style={styles.bookingBottom}><Text style={styles.bookingAmount}>{money(booking.estimated_cost_xaf)}</Text><Text style={styles.paymentStatus}>{payment?.status_display || 'Pas encore payé'}</Text></View>
            {isTechnician && booking.status === 'PENDING' ? <Button onPress={() => updateBookingStatus(booking, 'ACCEPTED')} disabled={busy} style={styles.bookingAction}>Accepter la mission</Button> : null}
            {isTechnician && booking.status === 'ACCEPTED' ? <Button onPress={() => updateBookingStatus(booking, 'IN_PROGRESS')} disabled={busy} style={styles.bookingAction}>Démarrer l’intervention</Button> : null}
            {isTechnician && booking.status === 'IN_PROGRESS' ? <Button onPress={() => updateBookingStatus(booking, 'COMPLETED')} disabled={busy} style={styles.bookingAction}>Marquer comme terminée</Button> : null}
            {!isTechnician && !payment && booking.status !== 'CANCELLED' ? <Button variant="secondary" onPress={() => { setSelectedBooking(booking); setPage('payment'); }} style={styles.bookingAction}>Choisir un paiement</Button> : null}
          </View>
        );
      })}
    </ScrollView>
  );

  const renderPayments = () => (
    <ScrollView contentContainerStyle={styles.pageContent} refreshing={busy} onRefresh={refresh}>
      <Text style={styles.eyebrow}>MOBILE MONEY & ESPÈCES</Text>
      <Text style={styles.pageTitle}>Mes paiements</Text>
      <Text style={styles.pageIntro}>Historique des règlements et transactions de vos interventions.</Text>
      {!payments.length ? <EmptyState title="Aucun paiement pour l’instant" text="Les règlements liés à vos demandes apparaîtront ici." /> : null}
      {payments.map((payment) => (
        <View key={payment.id} style={styles.paymentCard}>
          <View style={styles.bookingTop}><Text style={styles.bookingId}>TRANSACTION {payment.transaction_reference}</Text><StatusPill value={payment.payment_status} /></View>
          <View style={styles.paymentCardBody}><View><Text style={styles.paymentOptionTitle}>{payment.method_display}</Text><Text style={styles.bookingMeta}>Demande #{payment.intervention}</Text></View><Text style={styles.paymentTotalAmount}>{money(payment.amount_xaf)}</Text></View>
          <View style={styles.paymentCardFooter}><Text style={styles.bookingMeta}>Commission plateforme</Text><Text style={styles.paymentStatus}>{money(payment.platform_commission_xaf)}</Text><Text style={styles.bookingMeta}>Part artisan</Text><Text style={styles.paymentStatus}>{money(payment.technician_payout_xaf)}</Text></View>
        </View>
      ))}
      <View style={styles.notice}><Text style={styles.noticeText}>Les paiements MTN MoMo et Orange Money sont enregistrés en attente tant que la confirmation opérateur n’est pas branchée. Aucun code secret ne vous sera demandé dans TechFix.</Text></View>
    </ScrollView>
  );

  const renderTechnicianProfile = () => (
    <ScrollView contentContainerStyle={styles.pageContent} keyboardShouldPersistTaps="handled">
      <Text style={styles.eyebrow}>ESPACE ARTISAN</Text>
      <Text style={styles.pageTitle}>Votre atelier, votre réputation.</Text>
      <Text style={styles.pageIntro}>Gardez vos informations de quartier et vos tarifs à jour pour être trouvé localement.</Text>
      <Text style={styles.fieldLabel}>VILLE D’INTERVENTION</Text>
      <ChoiceRow items={CITIES} value={city} onChange={setCity} compact />
      <Field label="Quartier principal" value={form.neighborhood || techProfile?.neighborhood || ''} onChangeText={(value) => setField('neighborhood', value)} placeholder="Akwa, Bonamoussadi, Bastos…" autoCapitalize="words" />
      <Field label="Présentation et savoir-faire" value={form.bio || techProfile?.bio || ''} onChangeText={(value) => setField('bio', value)} placeholder="Décrivez votre expérience et les travaux que vous réalisez." multiline />
      <Text style={styles.fieldLabel}>SPÉCIALITÉ PRINCIPALE</Text>
      <ChoiceRow items={categories.map((category) => [String(category.id), category.name])} value={form.profileCategory || String(techProfile?.specialty_category || '')} onChange={(value) => setField('profileCategory', value)} compact />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <Button onPress={saveTechnicianProfile} disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer mon profil'}</Button>
      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Mes prestations</Text><Text style={styles.sectionNote}>prix en FCFA</Text></View>
      {techServices.map((service) => <View key={service.id} style={styles.serviceRow}><View style={styles.serviceIcon}><Text style={styles.serviceIconText}>⌂</Text></View><View style={styles.serviceCopy}><Text style={styles.serviceTitle}>{service.title}</Text><Text style={styles.serviceDescription}>{service.category_name}</Text></View><Text style={styles.priceAmount}>{money(service.base_price_xaf)}</Text></View>)}
      {!techServices.length ? <Text style={styles.softNote}>Pas encore de tarif publié. Ajoutez vos prestations pour aider les clients à choisir.</Text> : null}
      <View style={styles.serviceForm}>
        <Text style={styles.sectionTitle}>Ajouter un tarif</Text>
        <Text style={styles.fieldLabel}>Métier / catégorie</Text>
        <ChoiceRow items={categories.map((category) => [String(category.id), category.name])} value={serviceForm.category} onChange={(value) => setServiceForm((current) => ({ ...current, category: value }))} compact />
        <Field label="Nom de la prestation" value={serviceForm.title} onChangeText={(value) => setServiceForm((current) => ({ ...current, title: value }))} placeholder="Ex. : réparation prise électrique" autoCapitalize="sentences" />
        <Field label="Tarif de départ (FCFA)" value={serviceForm.price} onChangeText={(value) => setServiceForm((current) => ({ ...current, price: value }))} placeholder="5000" keyboardType="number-pad" />
        <Field label="Détails" value={serviceForm.description} onChangeText={(value) => setServiceForm((current) => ({ ...current, description: value }))} placeholder="Ce que comprend ce tarif…" multiline />
        <Button variant="secondary" onPress={createService} disabled={busy}>{busy ? 'Ajout…' : 'Publier la prestation'}</Button>
      </View>
      <Button variant="danger" onPress={logout}>Se déconnecter</Button>
    </ScrollView>
  );

  const renderProfile = () => (
    <ScrollView contentContainerStyle={styles.pageContent}>
      <Text style={styles.eyebrow}>MON ESPACE</Text>
      <Text style={styles.pageTitle}>Bonjour, {displayName}.</Text>
      <View style={styles.userPanel}>
        <View style={[styles.avatar, styles.profileAvatar]}><Text style={styles.avatarText}>{initials(`${user?.first_name || ''} ${user?.last_name || ''}`)}</Text></View>
        <View style={styles.userPanelInfo}><Text style={styles.userName}>{user?.first_name} {user?.last_name}</Text><Text style={styles.userPhone}>{user?.phone_number}</Text><Text style={styles.roleTag}>{isTechnician ? 'ARTISAN TECHFIX' : 'CLIENT'}</Text></View>
      </View>
      <Text style={styles.fieldLabel}>VILLE PRINCIPALE</Text>
      <ChoiceRow items={CITIES} value={city} onChange={setCity} compact />
      <View style={styles.profileStats}>
        <View style={styles.profileStat}><Text style={styles.profileStatValue}>{bookings.length}</Text><Text style={styles.profileStatLabel}>demandes</Text></View>
        <View style={styles.statDivider} />
        <View style={styles.profileStat}><Text style={styles.profileStatValue}>{payments.length}</Text><Text style={styles.profileStatLabel}>paiements</Text></View>
      </View>
      <View style={styles.localRibbon}><Text style={styles.ribbonMark}>✦</Text><View style={styles.ribbonCopy}><Text style={styles.ribbonTitle}>TechFix, c’est local.</Text><Text style={styles.ribbonText}>Un service pensé pour nos villes, nos quartiers et nos moyens de paiement.</Text></View></View>
      <Button variant="secondary" onPress={refresh} disabled={busy}>Actualiser mes informations</Button>
      <Button variant="danger" onPress={logout}>Se déconnecter</Button>
      <Text style={styles.appVersion}>TECHFIX CM · VOTRE QUARTIER, VOS ARTISANS</Text>
    </ScrollView>
  );

  const renderContent = () => {
    if (page === 'technician') return renderTechnician();
    if (page === 'booking') return renderBooking();
    if (page === 'payment') return renderPayment();
    if (tab === 'payments') return renderPayments();
    if (tab === 'bookings' || tab === 'jobs') return renderBookings();
    if (tab === 'profile') return isTechnician ? renderTechnicianProfile() : renderProfile();
    return renderDiscover();
  };

  if (booting) {
    return <SafeAreaView style={styles.safeArea}><StatusBar barStyle="dark-content" backgroundColor={C.paper} /><View style={styles.boot}><View style={styles.brandMark}><Text style={styles.brandMarkText}>T</Text><View style={styles.brandDot} /></View><ActivityIndicator color={C.forest} style={{ marginTop: 18 }} /><Text style={styles.bootText}>TechFix arrive dans votre quartier…</Text></View></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={C.paper} />
      <View style={styles.appShell}>
        {header}
        {!token ? (
          <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            {renderAuth()}
          </KeyboardAvoidingView>
        ) : (
          <>
            <View style={styles.flex}>{renderContent()}</View>
            {page === 'main' ? <View style={styles.bottomNav}>
              {!isTechnician ? <NavItem glyph="⌕" title="Découvrir" active={tab === 'discover'} onPress={() => navTo('discover')} /> : <NavItem glyph="▤" title="Missions" active={tab === 'jobs'} onPress={() => navTo('jobs')} />}
              {!isTechnician ? <NavItem glyph="▣" title="Demandes" active={tab === 'bookings'} onPress={() => navTo('bookings')} /> : <NavItem glyph="◈" title="Paiements" active={tab === 'payments'} onPress={() => navTo('payments')} />}
              <NavItem glyph="◉" title="Profil" active={tab === 'profile'} onPress={() => navTo('profile')} />
            </View> : null}
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

function NavItem({ glyph, title, active, onPress }) {
  return <Pressable onPress={onPress} style={styles.navItem}><Text style={[styles.navGlyph, active && styles.navGlyphActive]}>{glyph}</Text><Text style={[styles.navTitle, active && styles.navTitleActive]}>{title}</Text>{active ? <View style={styles.navIndicator} /> : null}</Pressable>;
}

function StatusPill({ value, small = false }) {
  const mapping = {
    PENDING: ['À confirmer', '#FFF1D1', '#87641C'], ACCEPTED: ['Acceptée', '#DDEBDD', '#23644A'],
    IN_PROGRESS: ['En cours', '#E4ECE6', '#355B4B'], COMPLETED: ['Terminée', '#E6EDE7', '#45604C'],
    CANCELLED: ['Annulée', '#F6E2DD', '#A9473B'], SUCCESS: ['Réglé', '#DDEBDD', '#23644A'],
    FAILED: ['Échec', '#F6E2DD', '#A9473B'], REFUNDED: ['Remboursé', '#E8E4D9', '#59675F'],
  };
  const [label, backgroundColor, color] = mapping[value] || [value || 'En attente', '#EEEAE0', '#59675F'];
  return <View style={[styles.statusPill, small && styles.statusPillSmall, { backgroundColor }]}><Text style={[styles.statusText, small && styles.statusTextSmall, { color }]}>{label}</Text></View>;
}

function EmptyState({ title, text, action, onAction }) {
  return <View style={styles.emptyState}><Text style={styles.emptyMark}>⌂</Text><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyText}>{text}</Text>{action ? <Button variant="secondary" onPress={onAction} style={styles.emptyAction}>{action}</Button> : null}</View>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.paper },
  appShell: { flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center', backgroundColor: C.paper, borderLeftWidth: Platform.OS === 'web' ? 1 : 0, borderRightWidth: Platform.OS === 'web' ? 1 : 0, borderColor: C.line },
  flex: { flex: 1 },
  topBar: { minHeight: 68, paddingHorizontal: 20, paddingVertical: 11, backgroundColor: C.paper, borderBottomWidth: 1, borderBottomColor: C.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.forest, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  brandMarkText: { color: C.paper, fontSize: 24, fontWeight: '900' },
  brandDot: { position: 'absolute', width: 8, height: 8, right: 4, top: 4, borderRadius: 4, backgroundColor: C.kola },
  brandName: { color: C.ink, fontSize: 22, fontWeight: '900', letterSpacing: 0 },
  brandSub: { color: C.muted, fontSize: 8, fontWeight: '700', letterSpacing: 0.6, marginTop: -2 },
  locationPill: { paddingHorizontal: 11, paddingVertical: 8, backgroundColor: C.leaf, borderRadius: 5, flexDirection: 'row', alignItems: 'center', gap: 5 },
  locationIcon: { color: C.forest, fontSize: 14, fontWeight: '700' },
  locationText: { color: C.forest, fontSize: 12, fontWeight: '800' },
  flagNote: { color: C.clay, fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  demoPanel: { marginTop: 16, padding: 13, backgroundColor: C.pale, borderRadius: 6, borderWidth: 1, borderColor: C.line },
  demoPanelHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 },
  demoTitle: { color: C.ink, fontSize: 12, fontWeight: '900' },
  demoBadge: { color: C.forest, fontSize: 8, fontWeight: '900', letterSpacing: 0.8, backgroundColor: C.leaf, paddingHorizontal: 6, paddingVertical: 4, borderRadius: 3 },
  demoHint: { color: C.muted, fontSize: 10, lineHeight: 15, marginBottom: 5 },
  demoAccount: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.line },
  demoAccountName: { color: C.ink, fontSize: 11, fontWeight: '800' },
  demoAccountPhone: { color: C.muted, fontSize: 10, marginTop: 2 },
  demoArrow: { color: C.forest, fontSize: 18, fontWeight: '800' },
  pageContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 32, gap: 12 },
  authPage: { paddingBottom: 30 },
  authHero: { backgroundColor: C.ink, paddingHorizontal: 24, paddingTop: 30, paddingBottom: 26, minHeight: 235, justifyContent: 'flex-end' },
  sunStamp: { width: 54, height: 54, borderRadius: 27, backgroundColor: C.kola, alignItems: 'center', justifyContent: 'center', marginBottom: 19, borderWidth: 1, borderColor: '#F7DB85' },
  sunStampText: { fontSize: 15, fontWeight: '900', color: C.ink },
  eyebrow: { fontSize: 10, fontWeight: '900', color: C.clay, letterSpacing: 1.5, marginBottom: 8 },
  authTitle: { fontSize: 31, lineHeight: 35, maxWidth: 330, fontWeight: '900', color: C.paper },
  authIntro: { fontSize: 14, lineHeight: 20, color: '#CED7CF', marginTop: 10, maxWidth: 320 },
  authForm: { padding: 20, paddingTop: 16 },
  authTabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.line, marginBottom: 16 },
  authTab: { paddingVertical: 12, paddingHorizontal: 14, marginRight: 8 },
  authTabActive: { borderBottomWidth: 3, borderBottomColor: C.forest },
  authTabText: { color: C.muted, fontSize: 13, fontWeight: '700' },
  authTabTextActive: { color: C.ink },
  sectionLabel: { color: C.muted, fontSize: 10, fontWeight: '900', letterSpacing: 1, marginTop: 4 },
  fieldWrap: { marginBottom: 12, flex: 1 },
  fieldLabel: { color: C.ink, fontSize: 12, fontWeight: '800', marginBottom: 6 },
  input: { minHeight: 48, borderWidth: 1, borderColor: C.line, borderRadius: 6, backgroundColor: C.white, paddingHorizontal: 13, color: C.ink, fontSize: 15 },
  inputMultiline: { minHeight: 88, textAlignVertical: 'top', paddingTop: 12 },
  twoFields: { flexDirection: 'row', gap: 10 },
  halfField: { flex: 1 },
  choiceRow: { flexDirection: 'row', gap: 8, paddingVertical: 5, paddingRight: 16 },
  choice: { paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: C.line, borderRadius: 5, backgroundColor: C.white },
  choiceCompact: { paddingHorizontal: 12, paddingVertical: 8 },
  choiceSelected: { backgroundColor: C.forest, borderColor: C.forest },
  choiceText: { color: C.muted, fontSize: 12, fontWeight: '700' },
  choiceTextSelected: { color: C.white },
  button: { minHeight: 50, backgroundColor: C.forest, borderRadius: 6, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', marginTop: 5 },
  buttonSecondary: { backgroundColor: C.white, borderWidth: 1, borderColor: C.forest },
  buttonQuiet: { backgroundColor: 'transparent', alignSelf: 'flex-start', minHeight: 38, paddingHorizontal: 0, marginTop: 0 },
  buttonDisabled: { opacity: 0.55 },
  buttonPressed: { opacity: 0.8, transform: [{ scale: 0.99 }] },
  buttonText: { color: C.white, fontSize: 14, fontWeight: '900' },
  buttonSecondaryText: { color: C.forest },
  errorText: { color: C.danger, fontSize: 12, lineHeight: 18, marginVertical: 7 },
  authFoot: { color: C.muted, fontSize: 11, textAlign: 'center', marginTop: 13 },
  pageTitle: { color: C.ink, fontSize: 28, lineHeight: 33, fontWeight: '900', marginBottom: 2 },
  pageIntro: { color: C.muted, fontSize: 14, lineHeight: 20, marginBottom: 7 },
  welcomeBand: { backgroundColor: C.ink, marginHorizontal: -20, marginTop: -20, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 20 },
  welcomeTitle: { color: C.paper, fontSize: 27, lineHeight: 32, fontWeight: '900' },
  welcomeText: { color: '#CCD8D0', fontSize: 13, marginTop: 5, marginBottom: 17 },
  searchBox: { minHeight: 48, borderRadius: 6, backgroundColor: C.paper, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8 },
  searchGlyph: { color: C.forest, fontSize: 24, lineHeight: 27 },
  searchInput: { flex: 1, color: C.ink, fontSize: 14, paddingVertical: 10 },
  cityHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  localHint: { fontSize: 9, color: C.clay, fontWeight: '900', letterSpacing: 1 },
  sectionHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 9 },
  sectionTitle: { color: C.ink, fontSize: 18, fontWeight: '900' },
  sectionNote: { color: C.muted, fontSize: 11 },
  resultCount: { color: C.muted, fontSize: 11, fontWeight: '700' },
  categoryRow: { flexDirection: 'row', gap: 9, paddingVertical: 2, paddingRight: 15 },
  categoryTile: { width: 84, height: 84, borderRadius: 6, backgroundColor: C.pale, alignItems: 'flex-start', justifyContent: 'space-between', padding: 10, borderWidth: 1, borderColor: 'transparent' },
  categoryTileSelected: { backgroundColor: C.leaf, borderColor: C.forest },
  categoryMark: { color: C.clay, fontSize: 20, fontWeight: '800' },
  categoryName: { color: C.ink, fontSize: 11, fontWeight: '800' },
  categoryNameSelected: { color: C.forest },
  techCard: { minHeight: 105, flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderWidth: 1, borderColor: C.line, borderRadius: 6, backgroundColor: C.white, gap: 10 },
  cardPressed: { opacity: 0.8 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.leaf, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: C.forest, fontSize: 15, fontWeight: '900' },
  techInfo: { flex: 1, gap: 3 },
  techTitleLine: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  techName: { color: C.ink, fontSize: 14, fontWeight: '900', flexShrink: 1 },
  verified: { color: C.forest, fontSize: 9, fontWeight: '900' },
  techSpecialty: { color: C.clay, fontSize: 12, fontWeight: '800' },
  techMeta: { color: C.muted, fontSize: 11 },
  ratingLine: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  rating: { color: '#9B6F19', fontSize: 11, fontWeight: '900' },
  ratingCount: { color: C.muted, fontSize: 10 },
  available: { color: C.forest, fontSize: 10, fontWeight: '800', marginLeft: 'auto' },
  chevron: { color: C.forest, fontSize: 24, fontWeight: '300' },
  localRibbon: { backgroundColor: C.leaf, borderRadius: 6, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6 },
  ribbonMark: { color: C.clay, fontSize: 23, fontWeight: '900' },
  ribbonCopy: { flex: 1 },
  ribbonTitle: { color: C.ink, fontSize: 13, fontWeight: '900' },
  ribbonText: { color: '#52695B', fontSize: 11, lineHeight: 16, marginTop: 3 },
  loader: { padding: 22 },
  backButton: { marginBottom: 0 },
  profileHero: { alignItems: 'center', paddingVertical: 16, backgroundColor: C.ink, borderRadius: 6, marginBottom: 9 },
  largeAvatar: { width: 76, height: 76, backgroundColor: C.kola, marginBottom: 10 },
  largeAvatarText: { color: C.ink, fontSize: 23 },
  profileName: { color: C.paper, fontSize: 23, fontWeight: '900' },
  profileTrade: { color: '#E7C775', fontSize: 14, fontWeight: '800', marginTop: 3 },
  profilePlace: { color: '#CDD7D0', fontSize: 12, marginTop: 8 },
  profileRating: { color: C.kola, fontSize: 13, fontWeight: '900', marginTop: 8 },
  verifiedBadge: { color: '#D7EDDA', fontSize: 11, fontWeight: '800', marginTop: 7 },
  serviceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: C.line, borderRadius: 6, padding: 11, backgroundColor: C.white },
  serviceRowSelected: { borderColor: C.forest, backgroundColor: '#F3F8F1' },
  serviceIcon: { width: 38, height: 38, borderRadius: 5, alignItems: 'center', justifyContent: 'center', backgroundColor: C.pale },
  serviceIconText: { color: C.forest, fontSize: 20, fontWeight: '900' },
  serviceCopy: { flex: 1 },
  serviceTitle: { color: C.ink, fontSize: 13, fontWeight: '900' },
  serviceDescription: { color: C.muted, fontSize: 10, lineHeight: 14, marginTop: 3 },
  servicePrice: { alignItems: 'flex-end' },
  priceAmount: { color: C.forest, fontSize: 12, fontWeight: '900' },
  priceLabel: { color: C.muted, fontSize: 9 },
  softNote: { textAlign: 'center', color: C.muted, fontSize: 10, lineHeight: 15, marginTop: 2 },
  selectedService: { padding: 11, borderLeftWidth: 3, borderLeftColor: C.kola, backgroundColor: '#F6F0DC' },
  selectedServiceText: { color: C.ink, fontSize: 12, fontWeight: '800' },
  costLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.line },
  costLabel: { color: C.muted, fontSize: 12 },
  costValue: { color: C.ink, fontSize: 16, fontWeight: '900' },
  successSeal: { width: 56, height: 56, backgroundColor: C.leaf, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 5 },
  successSealText: { color: C.forest, fontSize: 27, fontWeight: '900' },
  paymentTotal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.line, marginVertical: 4 },
  paymentTotalLabel: { color: C.muted, fontSize: 12 },
  paymentTotalAmount: { color: C.ink, fontSize: 19, fontWeight: '900' },
  paymentOptions: { gap: 8 },
  paymentOption: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: C.line, backgroundColor: C.white, borderRadius: 6, padding: 12 },
  paymentOptionSelected: { borderColor: C.forest, backgroundColor: '#F3F8F1' },
  radio: { width: 17, height: 17, borderWidth: 1.5, borderColor: '#9AA69D', borderRadius: 9 },
  radioSelected: { borderColor: C.forest, borderWidth: 5 },
  paymentOptionCopy: { flex: 1 },
  paymentOptionTitle: { color: C.ink, fontSize: 13, fontWeight: '900' },
  paymentOptionCaption: { color: C.muted, fontSize: 10, marginTop: 3 },
  notice: { backgroundColor: '#FFF1D1', padding: 11, borderRadius: 5 },
  noticeText: { color: '#74591E', fontSize: 11, lineHeight: 16 },
  bookingCard: { padding: 14, borderRadius: 6, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, marginBottom: 10 },
  bookingTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bookingId: { color: C.clay, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  statusPill: { borderRadius: 4, paddingHorizontal: 8, paddingVertical: 5 },
  statusPillSmall: { paddingHorizontal: 6, paddingVertical: 3, alignSelf: 'flex-end' },
  statusText: { fontSize: 10, fontWeight: '900' },
  statusTextSmall: { fontSize: 9 },
  bookingProblem: { color: C.ink, fontSize: 15, fontWeight: '900', marginTop: 10 },
  bookingMeta: { color: C.muted, fontSize: 11, marginTop: 5 },
  bookingBottom: { marginTop: 14, paddingTop: 11, borderTopWidth: 1, borderTopColor: C.line, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bookingAmount: { color: C.ink, fontSize: 15, fontWeight: '900' },
  paymentStatus: { color: C.muted, fontSize: 10, fontWeight: '700' },
  bookingAction: { marginTop: 11 },
  paymentHistoryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: C.line, paddingVertical: 11 },
  paymentCard: { padding: 14, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 6, marginBottom: 9 },
  paymentCardBody: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14 },
  paymentCardFooter: { borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  paymentHistoryRight: { alignItems: 'flex-end', gap: 5 },
  emptyState: { alignItems: 'center', paddingHorizontal: 20, paddingVertical: 29, backgroundColor: C.pale, borderRadius: 6, marginVertical: 5 },
  emptyMark: { color: C.clay, fontSize: 30, marginBottom: 7 },
  emptyTitle: { color: C.ink, fontSize: 15, fontWeight: '900', textAlign: 'center' },
  emptyText: { color: C.muted, fontSize: 12, lineHeight: 17, textAlign: 'center', marginTop: 6, maxWidth: 280 },
  emptyAction: { marginTop: 14 },
  userPanel: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 16, borderBottomWidth: 1, borderColor: C.line },
  profileAvatar: { width: 58, height: 58 },
  userPanelInfo: { flex: 1 },
  userName: { color: C.ink, fontSize: 16, fontWeight: '900' },
  userPhone: { color: C.muted, fontSize: 12, marginTop: 3 },
  roleTag: { color: C.forest, fontSize: 9, letterSpacing: 1, fontWeight: '900', marginTop: 7 },
  profileStats: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, backgroundColor: C.white, borderRadius: 6, borderWidth: 1, borderColor: C.line },
  serviceForm: { padding: 13, backgroundColor: C.pale, borderRadius: 6, gap: 8 },
  profileStat: { flex: 1, alignItems: 'center' },
  profileStatValue: { color: C.ink, fontSize: 19, fontWeight: '900' },
  profileStatLabel: { color: C.muted, fontSize: 10, marginTop: 3 },
  statDivider: { height: 34, width: 1, backgroundColor: C.line },
  appVersion: { color: C.muted, textAlign: 'center', fontSize: 8, fontWeight: '800', letterSpacing: 1, marginTop: 4 },
  bottomNav: { minHeight: 62, paddingHorizontal: 12, paddingTop: 5, paddingBottom: Platform.OS === 'ios' ? 2 : 5, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.paper, flexDirection: 'row', justifyContent: 'space-around' },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  navGlyph: { color: C.muted, fontSize: 21, lineHeight: 24 },
  navGlyphActive: { color: C.forest },
  navTitle: { color: C.muted, fontSize: 9, fontWeight: '700', marginTop: 1 },
  navTitleActive: { color: C.forest, fontWeight: '900' },
  navIndicator: { position: 'absolute', top: -5, width: 25, height: 2, backgroundColor: C.kola, borderRadius: 2 },
  boot: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  bootText: { marginTop: 12, color: C.muted, fontSize: 12 },
});
