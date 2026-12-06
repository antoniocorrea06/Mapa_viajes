import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://eetpzvdvpcdyngbpxggu.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_dyhXIH7rBE1b0FHaqr1AEA_hFwCg5m4";
const TABLE_NAME = "lugares";
const RATINGS_TABLE = "valoraciones";

const TIPOS = [
  { value: "Restaurante", emoji: "🍽️", color: "#ff8a3d" },
  { value: "Monumento", emoji: "🗿", color: "#c9a227" },
  { value: "Plaza", emoji: "🏛️", color: "#d98c6a" },
  { value: "Mirador", emoji: "🌄", color: "#4f7dff" },
  { value: "Museo", emoji: "🖼️", color: "#9b6bff" },
  { value: "Naturaleza", emoji: "🌲", color: "#2fb37a" },
  { value: "Alojamiento", emoji: "🏨", color: "#e2559b" },
  { value: "Rutas", emoji: "🥾", color: "#1fa3a3" },
  { value: "Escapada", emoji: "🗺️", color: "#e0b25c" },
];

const DEFAULT_CENTER = [40.2, -3.7]; // Península Ibérica
const DEFAULT_ZOOM = 5;
const DESKTOP_QUERY = window.matchMedia("(min-width: 960px)");

// Mapa de OpenStreetMap (gratis, sin API key). Se oscurece por CSS (.leaflet-tile-pane)
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_OPTIONS = {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
};

const ICONS = {
  heart:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  pin:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  edit:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/></svg>',
  trash:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  star:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
};

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const $ = (selector) => document.querySelector(selector);

const elements = {
  authPanel: $("#auth-panel"),
  mainPanel: $("#main-panel"),
  authTabLogin: $("#auth-tab-login"),
  authTabSignup: $("#auth-tab-signup"),
  loginForm: $("#login-form"),
  loginIdentifierInput: $("#login-identifier-input"),
  loginPasswordInput: $("#login-password-input"),
  signupForm: $("#signup-form"),
  signupUsernameInput: $("#signup-username-input"),
  signupEmailInput: $("#signup-email-input"),
  signupPasswordInput: $("#signup-password-input"),
  loginStatus: $("#login-status"),
  sessionInfo: $("#session-info"),
  sessionAvatar: $("#session-avatar"),
  logoutButton: $("#logout-button"),

  tabLista: $("#tab-lista"),
  tabCrear: $("#tab-crear"),
  tabMapa: $("#tab-mapa"),
  viewLista: $("#view-lista"),
  viewCrear: $("#view-crear"),
  viewMapa: $("#view-mapa"),
  side: $(".side"),

  form: $("#place-form"),
  nameInput: $("#place-name-input"),
  tipoInput: $("#place-tipo-input"),
  paisInput: $("#place-pais-input"),
  ciudadInput: $("#place-ciudad-input"),
  notaInput: $("#place-nota-input"),
  paisDatalist: $("#pais-datalist"),
  ciudadDatalist: $("#ciudad-datalist"),

  useMyLocationButton: $("#use-my-location"),
  addressSearchInput: $("#address-search-input"),
  addressSearchButton: $("#address-search-button"),
  addressResults: $("#address-results"),
  locationStatus: $("#location-status"),
  formMapContainer: $("#form-map"),

  filterPais: $("#filter-pais"),
  filterCiudad: $("#filter-ciudad"),
  filterTipo: $("#filter-tipo"),
  filterOrden: $("#filter-orden"),
  filterSearch: $("#filter-search"),
  filterChips: $("#filter-chips"),

  status: $("#status"),
  resultsCount: $("#results-count"),
  placesList: $("#places-list"),
  mainMapContainer: $("#main-map"),

  installButton: $("#install-button"),
  installModal: $("#install-modal"),
  installClose: $("#install-close"),
  installNative: $("#install-native"),
  installIos: $("#install-ios"),
  installAndroid: $("#install-android"),

  editModal: $("#edit-modal"),
  editForm: $("#edit-form"),
  editIdInput: $("#edit-id-input"),
  editNameInput: $("#edit-name-input"),
  editTipoInput: $("#edit-tipo-input"),
  editPaisInput: $("#edit-pais-input"),
  editCiudadInput: $("#edit-ciudad-input"),
  editNotaInput: $("#edit-nota-input"),
  editUseMyLocationButton: $("#edit-use-my-location"),
  editAddressSearchInput: $("#edit-address-search-input"),
  editAddressSearchButton: $("#edit-address-search-button"),
  editAddressResults: $("#edit-address-results"),
  editLocationStatus: $("#edit-location-status"),
  editMapContainer: $("#edit-map"),
  editCancelButton: $("#edit-cancel"),
  editCloseButton: $("#edit-close"),
};

/* --------------------------------- Estado --------------------------------- */

let allPlaces = [];
let ratingRows = []; // filas de la tabla valoraciones
let ratingsByPlace = new Map(); // lugar_id -> { avg, count, mine }
let ratingsAvailable = true;
let isLoading = false;

let selectedTipo = "";
let onlyFavs = false;
let userPos = null; // { lat, lng }
let currentTab = "lista";
let focusedPlaceId = null;

let formLat = null;
let formLng = null;
let formDireccion = null;
let formMap = null;
let formMarker = null;

let mainMap = null;
let mainMarkersLayer = null;

let editMap = null;
let editMarker = null;
let editLat = null;
let editLng = null;
let editDireccion = null;
let editingPlaceId = null;

let currentUser = null;
let currentProfile = null;
let profilesMap = new Map(); // user_id -> username

init();

async function init() {
  populateTipoControls();
  initFormMap();
  initMainMap();
  attachEventListeners();
  attachAuthListeners();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session) {
    await handleAuthenticated(session);
  } else {
    showAuthPanel();
  }

  supabase.auth.onAuthStateChange(async (event, session) => {
    if (event === "TOKEN_REFRESHED") return;
    if (session) {
      if (currentUser?.id !== session.user.id) {
        await handleAuthenticated(session);
      }
    } else {
      currentUser = null;
      currentProfile = null;
      showAuthPanel();
    }
  });
}

function isSupremo() {
  return currentProfile?.rol === "supremo";
}

function isDesktop() {
  return DESKTOP_QUERY.matches;
}

function attachEventListeners() {
  elements.tabLista.addEventListener("click", () => switchTab("lista"));
  elements.tabCrear.addEventListener("click", () => switchTab("crear"));
  elements.tabMapa.addEventListener("click", () => switchTab("mapa"));

  elements.form.addEventListener("submit", handleAddPlace);
  elements.useMyLocationButton.addEventListener("click", handleUseMyLocation);

  setupAddressSearch({
    input: elements.addressSearchInput,
    button: elements.addressSearchButton,
    resultsEl: elements.addressResults,
    setStatus: setLocationStatus,
    fallbackQuery: () =>
      [elements.nameInput.value.trim(), elements.ciudadInput.value.trim()].filter(Boolean).join(", "),
    onPick: async (result) => {
      if (!elements.nameInput.value.trim() && result.name) {
        elements.nameInput.value = result.name;
      }
      await setFormLocation(result.lat, result.lng, 16, result.addressData);
    },
  });

  setupAddressSearch({
    input: elements.editAddressSearchInput,
    button: elements.editAddressSearchButton,
    resultsEl: elements.editAddressResults,
    setStatus: setEditLocationStatus,
    fallbackQuery: () =>
      [elements.editNameInput.value.trim(), elements.editCiudadInput.value.trim()].filter(Boolean).join(", "),
    onPick: async (result) => {
      await setEditLocation(result.lat, result.lng, 16, result.addressData);
    },
  });

  // Filtros encadenados: país → ciudad → tipo
  elements.filterPais.addEventListener("change", () => {
    elements.filterCiudad.value = "";
    updateFilterOptions();
    renderFilteredResults();
  });
  elements.filterCiudad.addEventListener("change", () => {
    updateFilterOptions();
    renderFilteredResults();
  });
  elements.filterTipo.addEventListener("change", () => {
    selectedTipo = elements.filterTipo.value;
    renderFilteredResults();
  });
  elements.filterOrden.addEventListener("change", handleOrderChange);
  elements.filterSearch.addEventListener("input", debounce(() => renderFilteredResults(), 150));

  elements.paisInput.addEventListener("input", () => forceUppercase(elements.paisInput));
  elements.ciudadInput.addEventListener("input", () => forceUppercase(elements.ciudadInput));

  elements.editForm.addEventListener("submit", handleEditSubmit);
  elements.editCancelButton.addEventListener("click", closeEditModal);
  elements.editCloseButton.addEventListener("click", closeEditModal);
  elements.editUseMyLocationButton.addEventListener("click", handleEditUseMyLocation);
  elements.editPaisInput.addEventListener("input", () => forceUppercase(elements.editPaisInput));
  elements.editCiudadInput.addEventListener("input", () => forceUppercase(elements.editCiudadInput));

  // Cerrar los modales tocando fuera o con Esc
  elements.editModal.addEventListener("click", (event) => {
    if (event.target === elements.editModal) closeEditModal();
  });
  elements.installModal.addEventListener("click", (event) => {
    if (event.target === elements.installModal) closeInstallModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!elements.editModal.classList.contains("hidden")) closeEditModal();
    if (!elements.installModal.classList.contains("hidden")) closeInstallModal();
  });

  elements.installButton.addEventListener("click", openInstallModal);
  elements.installClose.addEventListener("click", closeInstallModal);
  elements.installNative.addEventListener("click", handleNativeInstall);

  DESKTOP_QUERY.addEventListener("change", () => {
    if (isDesktop() && currentTab === "mapa") switchTab("lista");
    refreshMapSizes();
  });
  window.addEventListener("resize", debounce(refreshMapSizes, 150));
}

function forceUppercase(input) {
  const cursorPosition = input.selectionStart;
  input.value = input.value.toUpperCase();
  input.setSelectionRange(cursorPosition, cursorPosition);
}

function debounce(fn, wait) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

function populateTipoControls() {
  for (const selectEl of [elements.tipoInput, elements.editTipoInput]) {
    for (const tipo of TIPOS) {
      const option = document.createElement("option");
      option.value = tipo.value;
      option.textContent = `${tipo.emoji} ${tipo.value}`;
      selectEl.append(option);
    }
  }
  renderChips();
}

function renderChips() {
  elements.filterChips.innerHTML = "";

  const favChip = document.createElement("button");
  favChip.type = "button";
  favChip.className = `chip chip-fav${onlyFavs ? " is-active" : ""}`;
  favChip.setAttribute("aria-pressed", String(onlyFavs));
  favChip.innerHTML = `${ICONS.heart}<span>Favoritos</span>`;
  favChip.addEventListener("click", () => {
    onlyFavs = !onlyFavs;
    renderChips();
    renderFilteredResults();
  });
  elements.filterChips.append(favChip);

  const nearOn = elements.filterOrden.value === "distancia";
  const nearChip = document.createElement("button");
  nearChip.type = "button";
  nearChip.className = `chip chip-fav${nearOn ? " is-active" : ""}`;
  nearChip.setAttribute("aria-pressed", String(nearOn));
  nearChip.innerHTML = `${ICONS.pin}<span>Cerca de mí</span>`;
  nearChip.addEventListener("click", () => {
    elements.filterOrden.value = nearOn ? "recientes" : "distancia";
    handleOrderChange();
  });
  elements.filterChips.append(nearChip);

}

function getTipo(tipo) {
  return TIPOS.find((t) => t.value === tipo) ?? TIPOS[TIPOS.length - 1];
}

/* --------------------------------- Auth --------------------------------- */

function attachAuthListeners() {
  elements.authTabLogin.addEventListener("click", () => switchAuthTab("login"));
  elements.authTabSignup.addEventListener("click", () => switchAuthTab("signup"));
  elements.loginForm.addEventListener("submit", handleLoginSubmit);
  elements.signupForm.addEventListener("submit", handleSignupSubmit);
  elements.logoutButton.addEventListener("click", handleLogout);
}

function switchAuthTab(tab) {
  const isLogin = tab === "login";

  elements.authTabLogin.classList.toggle("is-active", isLogin);
  elements.authTabSignup.classList.toggle("is-active", !isLogin);
  elements.authTabLogin.setAttribute("aria-selected", String(isLogin));
  elements.authTabSignup.setAttribute("aria-selected", String(!isLogin));

  elements.loginForm.classList.toggle("hidden", !isLogin);
  elements.signupForm.classList.toggle("hidden", isLogin);
  setLoginStatus("");
}

async function handleLoginSubmit(event) {
  event.preventDefault();

  const identifier = elements.loginIdentifierInput.value.trim();
  const password = elements.loginPasswordInput.value;

  const submitButton = elements.loginForm.querySelector("button");
  submitButton.disabled = true;
  setLoginStatus("Iniciando sesión...");

  let email = identifier;

  if (!identifier.includes("@")) {
    const { data: resolvedEmail, error: lookupError } = await supabase.rpc("get_email_for_username", {
      input_username: identifier,
    });

    if (lookupError || !resolvedEmail) {
      submitButton.disabled = false;
      setLoginStatus("No existe ninguna cuenta con ese nombre de usuario.");
      return;
    }

    email = resolvedEmail;
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  submitButton.disabled = false;

  if (error) {
    console.error(error);
    setLoginStatus("Usuario/email o contraseña incorrectos.");
    return;
  }

  setLoginStatus("");
}

async function handleSignupSubmit(event) {
  event.preventDefault();

  const username = elements.signupUsernameInput.value.trim();
  const email = elements.signupEmailInput.value.trim();
  const password = elements.signupPasswordInput.value;

  const submitButton = elements.signupForm.querySelector("button");
  submitButton.disabled = true;
  setLoginStatus("Creando cuenta...");

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { username } },
  });

  submitButton.disabled = false;

  if (error) {
    console.error(error);
    if (error.message?.toLowerCase().includes("already registered")) {
      setLoginStatus("Ese email ya tiene una cuenta.");
    } else {
      setLoginStatus("No se pudo crear la cuenta. Inténtalo de nuevo.");
    }
    return;
  }

  if (data.user) {
    const { data: createdProfile } = await supabase
      .from("profiles")
      .select("username")
      .eq("id", data.user.id)
      .maybeSingle();

    if (!createdProfile) {
      setLoginStatus(
        "Ese nombre de usuario ya está en uso. La cuenta se creó pero prueba con otro username, o contacta para corregirlo."
      );
      return;
    }
  }

  if (data.session) {
    setLoginStatus("");
    return;
  }

  setLoginStatus("Cuenta creada. Revisa tu email para confirmarla y luego inicia sesión.");
  elements.signupForm.reset();
  switchAuthTab("login");
}

function setLoginStatus(message) {
  elements.loginStatus.textContent = message;
}

async function handleLogout() {
  await supabase.auth.signOut();
}

async function handleAuthenticated(session) {
  currentUser = session.user;

  const [{ data: profile, error: profileError }, { data: allProfiles, error: allProfilesError }] = await Promise.all([
    supabase.from("profiles").select("rol, email, username").eq("id", currentUser.id).single(),
    supabase.from("profiles").select("id, username, email"),
  ]);

  if (profileError) console.error(profileError);
  if (allProfilesError) console.error(allProfilesError);

  currentProfile = profile ?? { rol: "editor" };
  profilesMap = new Map((allProfiles ?? []).map((p) => [p.id, p.username || p.email || "alguien"]));

  showMainPanel();
  await loadPlaces({ fit: true });
}

function showAuthPanel() {
  elements.authPanel.classList.remove("hidden");
  elements.mainPanel.classList.add("hidden");
  elements.loginForm.reset();
  elements.signupForm.reset();
  setLoginStatus("");
}

function showMainPanel() {
  elements.authPanel.classList.add("hidden");
  elements.mainPanel.classList.remove("hidden");
  const rolLabel = isSupremo() ? "Supremo" : "Editor";
  const nombre = currentProfile?.username || currentUser.email;
  elements.sessionInfo.textContent = `${nombre} · ${rolLabel}`;
  elements.sessionAvatar.textContent = (nombre || "?").trim().charAt(0);
  switchTab("lista");
}

/* ------------------------------- Pestañas -------------------------------- */

function switchTab(tab) {
  if (tab === "mapa" && isDesktop()) tab = "lista";
  currentTab = tab;

  const tabs = { lista: elements.tabLista, crear: elements.tabCrear, mapa: elements.tabMapa };
  for (const [name, button] of Object.entries(tabs)) {
    button.classList.toggle("is-active", name === tab);
    button.setAttribute("aria-selected", String(name === tab));
  }

  elements.viewLista.classList.toggle("hidden", tab !== "lista");
  elements.viewCrear.classList.toggle("hidden", tab !== "crear");
  elements.viewMapa.classList.toggle("hidden", tab !== "mapa");
  elements.side.classList.toggle("hidden", tab === "mapa");

  if (!isDesktop()) window.scrollTo({ top: 0 });

  setTimeout(() => {
    refreshMapSizes();
    if (tab === "mapa") renderMapMarkers(getFilteredPlaces(), { fit: !focusedPlaceId });
  }, 60);
}

function refreshMapSizes() {
  formMap?.invalidateSize();
  mainMap?.invalidateSize();
  editMap?.invalidateSize();
}

/* ------------------------------ Geocodificación ---------------------------- */

async function reverseGeocode(lat, lng) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&accept-language=es&lat=${lat}&lon=${lng}&addressdetails=1`
    );
    const result = await response.json();
    return {
      displayName: result?.display_name ?? null,
      ciudad: extractCiudad(result?.address),
      pais: result?.address?.country ?? null,
    };
  } catch (error) {
    console.error(error);
    return { displayName: null, ciudad: null, pais: null };
  }
}

function extractCiudad(address) {
  if (!address) return null;
  return address.city || address.town || address.village || address.municipality || address.county || null;
}

function autofillPaisCiudad(paisInput, ciudadInput, pais, ciudad) {
  if (pais) paisInput.value = pais.toUpperCase();
  if (ciudad) ciudadInput.value = ciudad.toUpperCase();
}

/**
 * Buscador de direcciones con hasta 5 resultados para elegir.
 * Si el campo está vacío, busca por el nombre del sitio (+ ciudad).
 */
function setupAddressSearch({ input, button, resultsEl, setStatus, fallbackQuery, onPick }) {
  const run = async () => {
    const query = input.value.trim() || fallbackQuery();

    if (!query) {
      setStatus("Escribe una dirección o el nombre del sitio.");
      return;
    }

    setStatus("Buscando...");
    button.disabled = true;
    resultsEl.classList.add("hidden");
    resultsEl.innerHTML = "";

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&addressdetails=1&accept-language=es&q=${encodeURIComponent(query)}`
      );
      const results = await response.json();

      if (!results || results.length === 0) {
        setStatus(`No se encontró "${query}". Prueba con otras palabras o toca el mapa.`);
        return;
      }

      setStatus(results.length === 1 ? "1 resultado:" : `${results.length} resultados, elige el correcto:`);

      for (const r of results) {
        const parts = (r.display_name ?? "").split(",").map((s) => s.trim());
        const title = r.name || parts[0] || "Sin nombre";
        const rest = parts.slice(r.name ? 0 : 1).filter((p) => p !== title).join(", ");

        const li = document.createElement("li");
        const option = document.createElement("button");
        option.type = "button";
        option.className = "address-result";
        const strong = document.createElement("strong");
        strong.textContent = title;
        const small = document.createElement("span");
        small.textContent = rest;
        option.append(strong, small);

        option.addEventListener("click", async () => {
          resultsEl.classList.add("hidden");
          resultsEl.innerHTML = "";
          await onPick({
            lat: Number(r.lat),
            lng: Number(r.lon),
            name: r.name || null,
            addressData: {
              displayName: r.display_name,
              ciudad: extractCiudad(r.address),
              pais: r.address?.country ?? null,
            },
          });
        });

        li.append(option);
        resultsEl.append(li);
      }

      resultsEl.classList.remove("hidden");
    } catch (error) {
      console.error(error);
      setStatus("No se pudo buscar la dirección. Inténtalo de nuevo.");
    } finally {
      button.disabled = false;
    }
  };

  button.addEventListener("click", run);
  // Enter en el buscador busca en vez de enviar el formulario
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      run();
    }
  });
}

function addTiles(map) {
  L.tileLayer(TILE_URL, TILE_OPTIONS).addTo(map);
}

function makePinIcon(place) {
  const tipo = getTipo(place.tipo);
  const fav = ratingsByPlace.get(place.id)?.mine?.favorito;
  return L.divIcon({
    className: "",
    html: `<div class="pin${fav ? " is-fav" : ""}" style="--c:${tipo.color}"><span>${tipo.emoji}</span></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -30],
  });
}

function makeDraftIcon() {
  return L.divIcon({
    className: "",
    html: '<div class="pin" style="--c:var(--accent)"><span>＋</span></div>',
    iconSize: [34, 34],
    iconAnchor: [17, 34],
  });
}

/* ---------------------------- Mapa del formulario -------------------------- */

function initFormMap() {
  formMap = L.map(elements.formMapContainer).setView(DEFAULT_CENTER, DEFAULT_ZOOM);
  addTiles(formMap);

  formMap.on("click", async (event) => {
    await setFormLocation(event.latlng.lat, event.latlng.lng, null, null, "Ubicación marcada a mano.");
  });
}

async function setFormLocation(lat, lng, zoom, addressData, statusPrefix) {
  formLat = lat;
  formLng = lng;

  if (formMarker) {
    formMarker.setLatLng([lat, lng]);
  } else {
    formMarker = L.marker([lat, lng], { draggable: true, icon: makeDraftIcon() }).addTo(formMap);
    formMarker.on("dragend", async () => {
      const position = formMarker.getLatLng();
      await setFormLocation(position.lat, position.lng, null, null, "Ajustado arrastrando el marcador.");
    });
  }

  formMap.setView([lat, lng], zoom ?? formMap.getZoom());

  if (addressData) {
    formDireccion = addressData.displayName;
    autofillPaisCiudad(elements.paisInput, elements.ciudadInput, addressData.pais, addressData.ciudad);
    setLocationStatus(`Ubicación: ${addressData.displayName ?? "marcada"}`);
    return;
  }

  setLocationStatus(`${statusPrefix ?? "Ubicación marcada."} Buscando dirección...`);
  const resultado = await reverseGeocode(lat, lng);
  formDireccion = resultado.displayName;
  autofillPaisCiudad(elements.paisInput, elements.ciudadInput, resultado.pais, resultado.ciudad);
  setLocationStatus(formDireccion ? `Ubicación: ${formDireccion}` : "Ubicación marcada (sin dirección disponible).");
}

function setLocationStatus(message) {
  elements.locationStatus.textContent = message;
}

function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocalización no soportada"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ lat: position.coords.latitude, lng: position.coords.longitude }),
      reject,
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  });
}

async function handleUseMyLocation() {
  setLocationStatus("Obteniendo tu ubicación...");
  try {
    const pos = await getCurrentPosition();
    userPos = pos;
    await setFormLocation(pos.lat, pos.lng, 16, null, "Ubicación actual detectada.");
  } catch (error) {
    console.error(error);
    setLocationStatus("No se pudo obtener tu ubicación. Revisa los permisos del navegador.");
  }
}

/* --------------------------------- Guardar --------------------------------- */

async function handleAddPlace(event) {
  event.preventDefault();

  const nombre = elements.nameInput.value.trim();
  const tipo = elements.tipoInput.value;

  if (!nombre || !tipo) return;

  setControlsDisabled(true);

  const { error } = await supabase.from(TABLE_NAME).insert({
    nombre,
    tipo,
    pais: elements.paisInput.value.trim() || null,
    ciudad: elements.ciudadInput.value.trim() || null,
    nota: elements.notaInput.value.trim() || null,
    latitud: formLat,
    longitud: formLng,
    direccion: formDireccion,
    user_id: currentUser.id,
  });

  setControlsDisabled(false);

  if (error) {
    renderError(error);
    return;
  }

  resetForm();
  switchTab("lista");
  await loadPlaces({ fit: true });
  setStatus("Lugar guardado.");
}

function resetForm() {
  elements.form.reset();
  formLat = null;
  formLng = null;
  formDireccion = null;
  elements.addressResults.classList.add("hidden");
  elements.addressResults.innerHTML = "";

  if (formMarker) {
    formMap.removeLayer(formMarker);
    formMarker = null;
  }

  formMap.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
  setLocationStatus("");
}

function setControlsDisabled(disabled) {
  for (const el of elements.form.querySelectorAll("input, select, textarea, button")) {
    el.disabled = disabled;
  }
}


/* ---------------------------------- Cargar ---------------------------------- */

async function loadPlaces({ fit = false } = {}) {
  setLoading(true);

  const [placesRes, ratingsRes] = await Promise.all([
    supabase
      .from(TABLE_NAME)
      .select("id, nombre, tipo, pais, ciudad, nota, latitud, longitud, direccion, created_at, user_id")
      .order("created_at", { ascending: false }),
    supabase.from(RATINGS_TABLE).select("lugar_id, user_id, favorito, estrellas"),
  ]);

  setLoading(false);

  if (placesRes.error) {
    renderError(placesRes.error);
    return;
  }

  if (ratingsRes.error) {
    // Si aún no se ha ejecutado la migración 06, la app sigue funcionando sin valoraciones
    console.warn("Valoraciones no disponibles:", ratingsRes.error.message);
    ratingsAvailable = false;
    ratingRows = [];
  } else {
    ratingsAvailable = true;
    ratingRows = ratingsRes.data ?? [];
  }

  allPlaces = placesRes.data ?? [];
  buildRatingsIndex();
  populateFilterOptions();
  renderFilteredResults({ fit });
}

function setLoading(loading) {
  isLoading = loading;
  if (!loading) return;

  elements.resultsCount.textContent = "Cargando lugares…";
  elements.placesList.innerHTML = "";
  for (let i = 0; i < 3; i += 1) {
    const li = document.createElement("li");
    li.className = "skeleton";
    li.setAttribute("aria-hidden", "true");
    elements.placesList.append(li);
  }
}

function buildRatingsIndex() {
  ratingsByPlace = new Map();

  for (const row of ratingRows) {
    let entry = ratingsByPlace.get(row.lugar_id);
    if (!entry) {
      entry = { sum: 0, count: 0, avg: null, mine: null };
      ratingsByPlace.set(row.lugar_id, entry);
    }
    if (row.estrellas) {
      entry.sum += row.estrellas;
      entry.count += 1;
    }
    if (row.user_id === currentUser?.id) {
      entry.mine = { favorito: row.favorito, estrellas: row.estrellas };
    }
  }

  for (const entry of ratingsByPlace.values()) {
    entry.avg = entry.count ? entry.sum / entry.count : null;
  }
}

function populateFilterOptions() {
  updateFilterOptions();
  fillDatalistWithUnique(elements.paisDatalist, "pais");
  fillDatalistWithUnique(elements.ciudadDatalist, "ciudad");
}

/**
 * Rellena los desplegables encadenados:
 * - País: todos los que hay.
 * - Ciudad: solo las del país elegido.
 * - Tipo: solo los tipos que hay en ese país/ciudad.
 * Cada opción lleva entre paréntesis cuántos sitios tiene.
 */
function updateFilterOptions() {
  const countBy = (places, field) => {
    const counts = new Map();
    for (const p of places) {
      if (!p[field]) continue;
      counts.set(p[field], (counts.get(p[field]) ?? 0) + 1);
    }
    return counts;
  };

  // País
  const paises = countBy(allPlaces, "pais");
  fillSelect(
    elements.filterPais,
    [...paises.keys()].sort((a, b) => a.localeCompare(b, "es")).map((v) => ({ value: v, label: `${v} (${paises.get(v)})` })),
    "Todos los países"
  );

  // Ciudad (dentro del país)
  const pais = elements.filterPais.value;
  const enPais = pais ? allPlaces.filter((p) => p.pais === pais) : allPlaces;
  const ciudades = countBy(enPais, "ciudad");
  fillSelect(
    elements.filterCiudad,
    [...ciudades.keys()].sort((a, b) => a.localeCompare(b, "es")).map((v) => ({ value: v, label: `${v} (${ciudades.get(v)})` })),
    "Todas las ciudades"
  );

  // Tipo (dentro del país y la ciudad)
  const ciudad = elements.filterCiudad.value;
  const enZona = ciudad ? enPais.filter((p) => p.ciudad === ciudad) : enPais;
  const tipos = countBy(enZona, "tipo");
  fillSelect(
    elements.filterTipo,
    TIPOS.filter((t) => tipos.has(t.value)).map((t) => ({ value: t.value, label: `${t.emoji} ${t.value} (${tipos.get(t.value)})` })),
    "Todos los tipos"
  );
  selectedTipo = elements.filterTipo.value;
}

function fillSelect(selectEl, options, allLabel) {
  const previousValue = selectEl.value;
  selectEl.innerHTML = "";

  const allOption = document.createElement("option");
  allOption.value = "";
  allOption.textContent = allLabel;
  selectEl.append(allOption);

  for (const opt of options) {
    const option = document.createElement("option");
    option.value = opt.value;
    option.textContent = opt.label;
    selectEl.append(option);
  }

  // Mantiene lo elegido si sigue existiendo; si no, vuelve a «Todos»
  selectEl.value = options.some((o) => o.value === previousValue) ? previousValue : "";
}

function uniqueValues(field) {
  return Array.from(new Set(allPlaces.map((place) => place[field]).filter(Boolean))).sort((a, b) =>
    a.localeCompare(b, "es")
  );
}

function fillDatalistWithUnique(datalistEl, field) {
  datalistEl.innerHTML = "";
  for (const value of uniqueValues(field)) {
    const option = document.createElement("option");
    option.value = value;
    datalistEl.append(option);
  }
}

/* ----------------------------- Filtro y orden ----------------------------- */

function normalize(text) {
  return (text ?? "")
    .toString()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function distanceKm(a, b) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function placeDistance(place) {
  if (!userPos || place.latitud == null || place.longitud == null) return null;
  return distanceKm(userPos, { lat: place.latitud, lng: place.longitud });
}

function formatDistance(km) {
  if (km == null) return null;
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 10) return `${km.toFixed(1).replace(".", ",")} km`;
  return `${Math.round(km).toLocaleString("es-ES")} km`;
}

function getFilteredPlaces() {
  const pais = elements.filterPais.value;
  const ciudad = elements.filterCiudad.value;
  const terms = normalize(elements.filterSearch.value.trim()).split(/\s+/).filter(Boolean);

  const filtered = allPlaces.filter((place) => {
    if (pais && place.pais !== pais) return false;
    if (ciudad && place.ciudad !== ciudad) return false;
    if (selectedTipo && place.tipo !== selectedTipo) return false;
    if (onlyFavs && !ratingsByPlace.get(place.id)?.mine?.favorito) return false;

    if (terms.length) {
      const haystack = normalize(
        [place.nombre, place.nota, place.ciudad, place.pais, place.direccion, place.tipo].join(" ")
      );
      if (!terms.every((term) => haystack.includes(term))) return false;
    }
    return true;
  });

  return sortPlaces(filtered);
}

function sortPlaces(places) {
  const orden = elements.filterOrden.value;
  const list = [...places];

  if (orden === "nombre") {
    list.sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }));
  } else if (orden === "valoracion") {
    list.sort((a, b) => {
      const ra = ratingsByPlace.get(a.id);
      const rb = ratingsByPlace.get(b.id);
      const avgA = ra?.avg ?? -1;
      const avgB = rb?.avg ?? -1;
      if (avgB !== avgA) return avgB - avgA;
      return (rb?.count ?? 0) - (ra?.count ?? 0);
    });
  } else if (orden === "distancia") {
    list.sort((a, b) => {
      const da = placeDistance(a);
      const db = placeDistance(b);
      if (da == null && db == null) return 0;
      if (da == null) return 1;
      if (db == null) return -1;
      return da - db;
    });
  }
  // "recientes": ya vienen ordenados por created_at desc

  return list;
}

async function handleOrderChange() {
  if (elements.filterOrden.value === "distancia" && !userPos) {
    setStatus("Obteniendo tu ubicación…");
    try {
      userPos = await getCurrentPosition();
      setStatus("");
    } catch (error) {
      console.error(error);
      setStatus("Sin permiso de ubicación: no se puede ordenar por distancia.");
      elements.filterOrden.value = "recientes";
    }
  }
  renderChips();
  renderFilteredResults({ fit: false });
}

function renderFilteredResults({ fit = true } = {}) {
  if (isLoading) return;
  const filtered = getFilteredPlaces();
  renderCount(filtered.length);
  renderList(filtered);
  renderMapMarkers(filtered, { fit });
}

function renderCount(shown) {
  const total = allPlaces.length;
  const word = total === 1 ? "lugar" : "lugares";
  elements.resultsCount.textContent = shown === total ? `${total} ${word}` : `${shown} de ${total} ${word}`;
}

/* ---------------------------------- Lista ---------------------------------- */

function renderList(places) {
  elements.placesList.innerHTML = "";

  if (places.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.className = "empty-state";
    emptyState.textContent = allPlaces.length
      ? "Ningún lugar coincide con la búsqueda o los filtros."
      : "Todavía no hay lugares. Añade el primero con el botón «Añadir».";
    elements.placesList.append(emptyState);
    return;
  }

  for (const place of places) {
    elements.placesList.append(buildCard(place));
  }
}

function buildCard(place) {
  const tipo = getTipo(place.tipo);
  const rating = ratingsByPlace.get(place.id);
  const esTuyo = place.user_id === currentUser?.id;
  const puedeEditarOBorrar = esTuyo || isSupremo();
  const tieneUbicacion = place.latitud != null && place.longitud != null;

  const card = document.createElement("li");
  card.className = `place-card${focusedPlaceId === place.id ? " is-focused" : ""}`;
  card.dataset.id = place.id;
  card.style.setProperty("--tipo", tipo.color);

  // Cabecera compacta (estilo «Atlas»): icono del tipo, nombre y favorito
  const head = document.createElement("div");
  head.className = "card-head";

  const dot = document.createElement("span");
  dot.className = "card-dot";
  dot.textContent = tipo.emoji;
  dot.setAttribute("aria-hidden", "true");

  const headText = document.createElement("div");
  headText.className = "card-headtext";

  const title = document.createElement("button");
  title.type = "button";
  title.className = "card-title";
  title.textContent = place.nombre;
  title.addEventListener("click", () => focusPlaceOnMap(place));

  const meta = document.createElement("p");
  meta.className = "card-meta";
  meta.textContent = [
    tipo.value,
    [place.ciudad, place.pais].filter(Boolean).join(", "),
    formatDistance(placeDistance(place)),
  ]
    .filter(Boolean)
    .join(" · ");

  headText.append(title, meta);
  head.append(dot, headText);

  if (ratingsAvailable) {
    const isFav = Boolean(rating?.mine?.favorito);
    const favButton = document.createElement("button");
    favButton.type = "button";
    favButton.className = "fav-btn";
    favButton.setAttribute("aria-pressed", String(isFav));
    favButton.setAttribute("aria-label", isFav ? "Quitar de favoritos" : "Añadir a favoritos");
    favButton.innerHTML = ICONS.heart;
    favButton.addEventListener("click", () => saveValoracion(place.id, { favorito: !isFav }));
    head.append(favButton);
  }

  card.append(head);

  // Cuerpo
  const body = document.createElement("div");
  body.className = "card-body";

  if (ratingsAvailable) body.append(buildRating(place, rating));

  if (place.nota) {
    const nota = document.createElement("p");
    nota.className = "card-nota";
    nota.textContent = place.nota;
    body.append(nota);
  }

  if (place.direccion) {
    const direccion = document.createElement("p");
    direccion.className = "card-direccion";
    direccion.textContent = place.direccion;
    body.append(direccion);
  }

  const autor = document.createElement("p");
  autor.className = "card-autor";
  autor.textContent = esTuyo ? "Añadido por ti" : `Añadido por ${profilesMap.get(place.user_id) || "alguien"}`;
  body.append(autor);

  const actions = document.createElement("div");
  actions.className = "card-actions";

  if (tieneUbicacion) {
    const maps = document.createElement("a");
    maps.className = "btn btn-primary btn-sm";
    maps.href = googleMapsUrl(place);
    maps.target = "_blank";
    maps.rel = "noopener";
    maps.textContent = "Cómo llegar";
    actions.append(maps);

    if (!isDesktop()) {
      const ver = document.createElement("button");
      ver.type = "button";
      ver.className = "btn btn-ghost btn-sm";
      ver.textContent = "Mapa";
      ver.addEventListener("click", () => focusPlaceOnMap(place));
      actions.append(ver);
    }
  }

  if (puedeEditarOBorrar) {
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "btn btn-ghost btn-sm icon-action";
    editButton.setAttribute("aria-label", "Editar");
    editButton.title = "Editar";
    editButton.innerHTML = ICONS.edit;
    editButton.addEventListener("click", () => openEditModal(place));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn btn-danger btn-sm icon-action";
    deleteButton.setAttribute("aria-label", "Eliminar");
    deleteButton.title = "Eliminar";
    deleteButton.innerHTML = ICONS.trash;
    deleteButton.addEventListener("click", () => handleDeletePlace(place));

    actions.append(editButton, deleteButton);
  }

  if (actions.childElementCount) body.append(actions);
  card.append(body);
  return card;
}

function buildRating(place, rating) {
  const wrap = document.createElement("div");
  wrap.className = "card-rating";

  const stars = document.createElement("div");
  stars.className = "stars";
  stars.setAttribute("role", "group");
  stars.setAttribute("aria-label", "Tu valoración");

  const mine = rating?.mine?.estrellas ?? 0;

  for (let n = 1; n <= 5; n += 1) {
    const star = document.createElement("button");
    star.type = "button";
    star.className = `star-btn${n <= mine ? " is-on" : ""}`;
    star.setAttribute("aria-label", `${n} ${n === 1 ? "estrella" : "estrellas"}`);
    star.setAttribute("aria-pressed", String(n === mine));
    star.innerHTML = ICONS.star;
    // Pulsar la misma estrella otra vez quita la valoración
    star.addEventListener("click", () => saveValoracion(place.id, { estrellas: n === mine ? null : n }));
    stars.append(star);
  }

  wrap.append(stars);

  const avg = document.createElement("span");
  avg.className = "rating-avg";
  if (rating?.count) {
    const strong = document.createElement("strong");
    strong.textContent = `★ ${rating.avg.toFixed(1).replace(".", ",")}`;
    avg.append(strong, ` · ${rating.count} ${rating.count === 1 ? "voto" : "votos"}`);
  } else {
    avg.textContent = "Sin valorar";
  }
  wrap.append(avg);

  return wrap;
}

/* ------------------------- Favoritos y valoraciones ------------------------- */

async function saveValoracion(lugarId, patch) {
  const index = ratingRows.findIndex((r) => r.lugar_id === lugarId && r.user_id === currentUser.id);
  const previous = index >= 0 ? { ...ratingRows[index] } : null;
  const next = {
    lugar_id: lugarId,
    user_id: currentUser.id,
    favorito: previous?.favorito ?? false,
    estrellas: previous?.estrellas ?? null,
    ...patch,
  };

  // Actualización optimista: se ve al instante
  if (index >= 0) ratingRows[index] = next;
  else ratingRows.push(next);
  buildRatingsIndex();
  renderFilteredResults({ fit: false });

  const { error } = await supabase
    .from(RATINGS_TABLE)
    .upsert({ ...next, updated_at: new Date().toISOString() }, { onConflict: "lugar_id,user_id" });

  if (error) {
    console.error(error);
    if (previous) ratingRows[index] = previous;
    else ratingRows = ratingRows.filter((r) => r !== next);
    buildRatingsIndex();
    renderFilteredResults({ fit: false });
    setStatus("No se pudo guardar la valoración.");
  }
}

/* ------------------------------ Acciones lugar ------------------------------ */

function googleMapsUrl(place) {
  return `https://www.google.com/maps/search/?api=1&query=${place.latitud},${place.longitud}`;
}

async function handleDeletePlace(place) {
  const confirmed = window.confirm(`¿Eliminar «${place.nombre}» de la lista?`);
  if (!confirmed) return;

  const { error } = await supabase.from(TABLE_NAME).delete().eq("id", place.id);

  if (error) {
    renderError(error);
    return;
  }

  await loadPlaces();
  setStatus("Lugar eliminado.");
}

/* --------------------------------- Editar ---------------------------------- */

function openEditModal(place) {
  editingPlaceId = place.id;
  elements.editIdInput.value = place.id;
  elements.editNameInput.value = place.nombre;
  elements.editTipoInput.value = place.tipo;
  elements.editPaisInput.value = place.pais ?? "";
  elements.editCiudadInput.value = place.ciudad ?? "";
  elements.editNotaInput.value = place.nota ?? "";
  elements.editAddressSearchInput.value = "";
  elements.editAddressResults.classList.add("hidden");
  elements.editAddressResults.innerHTML = "";

  editLat = place.latitud;
  editLng = place.longitud;
  editDireccion = place.direccion ?? null;

  elements.editModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  if (!editMap) initEditMap();

  setTimeout(() => {
    editMap.invalidateSize();

    if (editMarker) {
      editMap.removeLayer(editMarker);
      editMarker = null;
    }

    if (editLat != null && editLng != null) {
      placeEditMarker(editLat, editLng);
      editMap.setView([editLat, editLng], 15);
      setEditLocationStatus(editDireccion ? `Ubicación: ${editDireccion}` : "Ubicación marcada.");
    } else {
      editMap.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
      setEditLocationStatus("");
    }

    elements.editNameInput.focus({ preventScroll: true });
  }, 100);
}

function closeEditModal() {
  elements.editModal.classList.add("hidden");
  document.body.style.overflow = "";
  editingPlaceId = null;
}

function initEditMap() {
  editMap = L.map(elements.editMapContainer).setView(DEFAULT_CENTER, DEFAULT_ZOOM);
  addTiles(editMap);

  editMap.on("click", async (event) => {
    await setEditLocation(event.latlng.lat, event.latlng.lng, null, null, "Ubicación marcada a mano.");
  });
}

function placeEditMarker(lat, lng) {
  editMarker = L.marker([lat, lng], { draggable: true, icon: makeDraftIcon() }).addTo(editMap);
  editMarker.on("dragend", async () => {
    const position = editMarker.getLatLng();
    await setEditLocation(position.lat, position.lng, null, null, "Ajustado arrastrando el marcador.");
  });
}

async function setEditLocation(lat, lng, zoom, addressData, statusPrefix) {
  editLat = lat;
  editLng = lng;

  if (editMarker) editMarker.setLatLng([lat, lng]);
  else placeEditMarker(lat, lng);

  editMap.setView([lat, lng], zoom ?? editMap.getZoom());

  if (addressData) {
    editDireccion = addressData.displayName;
    autofillPaisCiudad(elements.editPaisInput, elements.editCiudadInput, addressData.pais, addressData.ciudad);
    setEditLocationStatus(`Ubicación: ${addressData.displayName ?? "marcada"}`);
    return;
  }

  setEditLocationStatus(`${statusPrefix ?? "Ubicación marcada."} Buscando dirección...`);
  const resultado = await reverseGeocode(lat, lng);
  editDireccion = resultado.displayName;
  autofillPaisCiudad(elements.editPaisInput, elements.editCiudadInput, resultado.pais, resultado.ciudad);
  setEditLocationStatus(editDireccion ? `Ubicación: ${editDireccion}` : "Ubicación marcada (sin dirección disponible).");
}

function setEditLocationStatus(message) {
  elements.editLocationStatus.textContent = message;
}

async function handleEditUseMyLocation() {
  setEditLocationStatus("Obteniendo tu ubicación...");
  try {
    const pos = await getCurrentPosition();
    userPos = pos;
    await setEditLocation(pos.lat, pos.lng, 16, null, "Ubicación actual detectada.");
  } catch (error) {
    console.error(error);
    setEditLocationStatus("No se pudo obtener tu ubicación.");
  }
}

async function handleEditSubmit(event) {
  event.preventDefault();
  if (!editingPlaceId) return;

  const submitButton = elements.editForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  const { error } = await supabase
    .from(TABLE_NAME)
    .update({
      nombre: elements.editNameInput.value.trim(),
      tipo: elements.editTipoInput.value,
      pais: elements.editPaisInput.value.trim() || null,
      ciudad: elements.editCiudadInput.value.trim() || null,
      nota: elements.editNotaInput.value.trim() || null,
      latitud: editLat,
      longitud: editLng,
      direccion: editDireccion,
    })
    .eq("id", editingPlaceId);

  submitButton.disabled = false;

  if (error) {
    renderError(error);
    return;
  }

  closeEditModal();
  await loadPlaces();
  setStatus("Cambios guardados.");
}

/* -------------------------------- Mapa principal ------------------------------- */

function initMainMap() {
  mainMap = L.map(elements.mainMapContainer, { zoomControl: true }).setView(DEFAULT_CENTER, DEFAULT_ZOOM);
  addTiles(mainMap);
  mainMarkersLayer = L.layerGroup().addTo(mainMap);
}

function buildPopupHtml(place) {
  const tipo = getTipo(place.tipo);
  const autor = profilesMap.get(place.user_id) || "alguien";
  const rating = ratingsByPlace.get(place.id);
  const lugar = [place.ciudad, place.pais].filter(Boolean).join(", ");
  const ratingText = rating?.count ? ` · ★ ${rating.avg.toFixed(1).replace(".", ",")}` : "";

  return `
    <span class="popup-tipo">${escapeHtml(`${tipo.emoji} ${tipo.value}`)}${escapeHtml(ratingText)}</span>
    <strong class="popup-title">${escapeHtml(place.nombre)}</strong>
    ${lugar ? `<span class="popup-meta">${escapeHtml(lugar)}</span><br />` : ""}
    ${place.nota ? `<em>${escapeHtml(place.nota)}</em><br />` : ""}
    <span class="popup-meta">Añadido por ${escapeHtml(autor)}</span><br />
    <a class="popup-maps-link" href="${googleMapsUrl(place)}" target="_blank" rel="noopener">Cómo llegar</a>
  `;
}

function renderMapMarkers(places, { fit = true } = {}) {
  if (!mainMap) return;
  mainMap.invalidateSize();
  mainMarkersLayer.clearLayers();

  const withLocation = places.filter((place) => place.latitud != null && place.longitud != null);

  for (const place of withLocation) {
    const marker = L.marker([place.latitud, place.longitud], { icon: makePinIcon(place) })
      .bindPopup(buildPopupHtml(place))
      .addTo(mainMarkersLayer);
    marker.on("click", () => highlightCard(place.id, { scroll: true }));
  }

  if (fit && withLocation.length > 0) {
    const bounds = L.latLngBounds(withLocation.map((place) => [place.latitud, place.longitud]));
    mainMap.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }
}

function highlightCard(id, { scroll = false } = {}) {
  focusedPlaceId = id;
  for (const card of elements.placesList.querySelectorAll(".place-card")) {
    const match = card.dataset.id === String(id);
    card.classList.toggle("is-focused", match);
    if (match && scroll && isDesktop()) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function focusPlaceOnMap(place) {
  if (place.latitud == null || place.longitud == null) {
    setStatus("Este lugar no tiene ubicación guardada.");
    return;
  }

  highlightCard(place.id);
  if (!isDesktop()) switchTab("mapa");

  setTimeout(() => {
    mainMap.invalidateSize();
    mainMap.setView([place.latitud, place.longitud], 16);
    L.popup({ offset: [0, -30] })
      .setLatLng([place.latitud, place.longitud])
      .setContent(buildPopupHtml(place))
      .openOn(mainMap);
  }, 120);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

/* ----------------------------- Instalar como app ----------------------------- */

let deferredInstallPrompt = null;

// Chrome/Android avisa de que la app se puede instalar: guardamos el aviso para usarlo con un botón
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  elements.installNative.classList.remove("hidden");
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  closeInstallModal();
  elements.installButton.classList.add("hidden");
});

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function openInstallModal() {
  const ua = navigator.userAgent;
  const isIos = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /android/i.test(ua);

  // En el móvil se enseñan solo los pasos de su sistema; en el ordenador, los dos
  elements.installIos.classList.toggle("hidden", isAndroid);
  elements.installAndroid.classList.toggle("hidden", isIos);
  elements.installNative.classList.toggle("hidden", !deferredInstallPrompt);

  elements.installModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeInstallModal() {
  elements.installModal.classList.add("hidden");
  document.body.style.overflow = "";
}

async function handleNativeInstall() {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  elements.installNative.classList.add("hidden");
}

if (isStandalone()) elements.installButton.classList.add("hidden");

// Service worker mínimo: hace que Chrome ofrezca «Instalar aplicación»
if ("serviceWorker" in navigator && window.isSecureContext) {
  navigator.serviceWorker.register("./sw.js").catch((error) => console.warn("SW no registrado:", error));
}

/* --------------------------------- Estado UI --------------------------------- */

let statusTimer = null;

function setStatus(message) {
  elements.status.textContent = message;
  clearTimeout(statusTimer);
  if (message) {
    statusTimer = setTimeout(() => {
      elements.status.textContent = "";
    }, 4000);
  }
}

function renderError(error) {
  console.error(error);
  setStatus("No se pudo conectar con Supabase. Revisa la tabla y las políticas del proyecto.");
}
