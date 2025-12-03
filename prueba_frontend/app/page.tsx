'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

// Importar la API corregida
import { api } from '@/lib/api';

// Importar tipos desde lib/types
import { SearchData, SearchResponse } from '@/lib/types';

// Importar validaciones comunes
import { validateObject, searchValidationRules } from '@/lib/validation';

export default function HomePage() {
  const [searchData, setSearchData] = useState<SearchData>({
    dni: '',
    nombre: '',
    tipoDocumento: 'nacimiento'
  });

  const [showResults, setShowResults] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [systemAlerts, setSystemAlerts] = useState<string[]>([]);

  // Verificar estado del servidor
  useEffect(() => {
    const checkSystemStatus = async () => {
      try {
        // 1. Inicializar la conexión con Sanctum para obtener la cookie CSRF
        await api.init();
        // 2. Ahora, verificar la salud del servidor
        await api.healthCheck();
        setServerStatus('online');

        const alerts = [
          '✅ Sistema principal: Operativo',
          '🛡️ Firewall: Activado',
          '🔒 Cifrado AES-256: Activo',
          '👁️ Auditoría: Monitoreando',
          '🍪 Sesiones Seguras: Activas',
          '📊 Base de datos: Sincronizada'
        ];
        setSystemAlerts(alerts);

      } catch (error) {
        setServerStatus('offline');
        setSystemAlerts([
          '🚨 CRÍTICO: Servidor no disponible',
          '⚠️ Todos los servicios están offline',
          '🔧 Contacte al soporte técnico'
        ]);
      }
    };

    checkSystemStatus();
    const interval = setInterval(checkSystemStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validar datos antes de buscar
    const validation = validateObject(searchData, searchValidationRules);
    if (!validation.valid) {
      const errorMessages = Object.values(validation.errors).join('; ');
      alert(`❌ Errores de validación: ${errorMessages}`);
      return;
    }

    if (!searchData.dni || searchData.dni.length !== 8 || !/^\d+$/.test(searchData.dni)) {
      alert('❌ POR SEGURIDAD: Debe ingresar un DNI válido de 8 dígitos numéricos');
      return;
    }

    if (!searchData.nombre || searchData.nombre.trim().length < 2) {
      alert('❌ POR SEGURIDAD: Debe ingresar el nombre completo (mínimo 2 caracteres)');
      return;
    }

    setLoading(true);
    setShowResults(false);
    setSearchResults(null);

    try {
      const results = await api.busquedaRapida(searchData);
      setSearchResults(results);

    } catch (error: any) {
      console.error('🚨 Error en búsqueda:', error);

      setSearchResults({
        success: false,
        encontrado: false,
        error: error.details?.message || error.message || 'Ocurrió un error inesperado.',
        mensaje: error.details?.message || error.message || 'Ocurrió un error inesperado.',
      });

    } finally {
      setLoading(false);
      setShowResults(true);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === 'dni' && value.length > 8) {
      return;
    }

    setSearchData({
      ...searchData,
      [name]: value
    });
  };

  const realizarNuevaBusqueda = () => {
    setShowResults(false);
    setSearchResults(null);
    setSearchData({
      dni: '',
      nombre: '',
      tipoDocumento: 'nacimiento'
    });
  };

  // Componente para renderizar las nuevas advertencias
  const WarningBlock = ({ advertencia }: { advertencia: SearchResponse['advertencia'] }) => {
    if (!advertencia) return null;

    const isProbation = advertencia.tipo === 'ADVERTENCIA_PRUEBA';
    const bgColor = isProbation ? 'bg-red-500/20 border-red-400/30' : 'bg-yellow-500/20 border-yellow-400/30';
    const textColor = isProbation ? 'text-red-200' : 'text-yellow-200';
    const icon = isProbation ? '🔥' : '⚠️';

    return (
      <div className={`mb-8 ${bgColor} rounded-2xl p-6 backdrop-blur-sm`}>
        <div className="flex items-start space-x-4">
          <div className="w-10 h-10 bg-black/20 rounded-xl flex items-center justify-center flex-shrink-0 mt-1">
            <span className={`${textColor} text-lg`}>{icon}</span>
          </div>
          <div>
            <h4 className={`font-bold ${textColor} mb-2 text-lg`}>
              {advertencia.tipo.replace('_', ' ')}
            </h4>
            <p className={`${textColor}/90 text-sm leading-relaxed`}>
              {advertencia.mensaje}
            </p>
          </div>
        </div>
      </div>
    );
  };

  // Navbar scroll effect
  useEffect(() => {
    const handleScroll = () => {
      const navbar = document.getElementById("navbar");
      if (navbar) {
        if (window.scrollY > 50) {
          navbar.classList.add("scrolled");
        } else {
          navbar.classList.remove("scrolled");
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Smooth scrolling
  useEffect(() => {
    const handleAnchorClick = (e: Event) => {
      const target = e.target as HTMLAnchorElement;
      if (target.matches('a[href^="#"]')) {
        e.preventDefault();
        const element = document.querySelector(target.getAttribute("href")!);
        if (element) {
          element.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }
    };

    document.addEventListener("click", handleAnchorClick);
    return () => document.removeEventListener("click", handleAnchorClick);
  }, []);

  // Hamburger menu
  useEffect(() => {
    const hamburgerMenu = document.getElementById("hamburger-menu");
    const navLinks = document.getElementById("nav-links");

    if (!hamburgerMenu || !navLinks) return;

    const toggleMenu = () => {
      hamburgerMenu.classList.toggle("active");
      navLinks.classList.toggle("active");
      document.body.style.overflow = navLinks.classList.contains("active") ? "hidden" : "";
    };

    hamburgerMenu.addEventListener("click", toggleMenu);

    // Close menu on link click (including mobile buttons)
    const navItems = navLinks.querySelectorAll("a, .nav-btn-mobile");
    navItems.forEach((item) => {
      item.addEventListener("click", () => {
        hamburgerMenu.classList.remove("active");
        navLinks.classList.remove("active");
        document.body.style.overflow = "";
      });
    });

    return () => {
      hamburgerMenu.removeEventListener("click", toggleMenu);
      navItems.forEach((item) => {
        item.removeEventListener("click", () => {});
      });
    };
  }, []);

  // Carousel functionality
  useEffect(() => {
    const municipalidadesData = [
      {
        id: "modal1",
        image: "/assets/index/municipalidades/AZANGARO.png",
        title: "Municipalidad Provincial de Azangaro – Puno",
        description: "Implementación exitosa que redujo tiempos de atención en 70%",
      },
      {
        id: "modal2",
        image: "/assets/index/municipalidades/CASTILLA.png",
        title: "Municipalidad Provincial de Castilla - Arequipa",
        description: "Digitalización completa que optimizó nuestros procesos",
      },
      {
        id: "modal3",
        image: "/assets/index/municipalidades/CAYLLOMA.png",
        title: "Municipalidad Provincial de Caylloma - Arequipa",
        description: "Sistema 100% operativo desde el primer día",
      },
      {
        id: "modal4",
        image: "/assets/index/municipalidades/CERRO-AZUL.png",
        title: "Municipalidad Distrital de Cerro Azul - Lima",
        description: "Modernización completa del registro civil",
      },
      {
        id: "modal5",
        image: "/assets/index/municipalidades/EL-COLLAO-ILAVE.png",
        title: "Municipalidad Provincial de el Collao Ilave - Puno",
        description: "Implementación que triplicó la eficiencia",
      },
      {
        id: "modal6",
        image: "/assets/index/municipalidades/PAITA.png",
        title: "Municipalidad Distrital de Paita - Piura",
        description: "Solución integral que mejoró la transparencia",
      },
    ];

    const modalData: { [key: string]: any } = {
      modal1: {
        title: "Municipalidad Provincial de Azangaro – Puno",
        image: "/assets/index/municipalidades/AZANGARO.png",
        text: "Implementación exitosa que redujo tiempos de atención en 70% y eliminó errores en registros. Transformación digital completa que mejoró significativamente los servicios al ciudadano.",
      },
      modal2: {
        title: "Municipalidad Provincial de Castilla - Arequipa",
        image: "/assets/index/municipalidades/CASTILLA.png",
        text: "Digitalización completa que optimizó nuestros procesos y mejoró el servicio al ciudadano. Implementación realizada en tiempo récord con excelentes resultados.",
      },
      modal3: {
        title: "Municipalidad Provincial de Caylloma - Arequipa",
        image: "/assets/index/municipalidades/CAYLLOMA.png",
        text: "Sistema 100% operativo desde el primer día, con capacitación efectiva y soporte continuo. Los ciudadanos ahora disfrutan de trámites más rápidos y eficientes.",
      },
      modal4: {
        title: "Municipalidad Distrital de Cerro Azul - Lima",
        image: "/assets/index/municipalidades/CERRO-AZUL.png",
        text: "Modernización completa del registro civil con atención al ciudadano 24/7 mediante plataforma digital. Mejora notable en la satisfacción de los usuarios.",
      },
      modal5: {
        title: "Municipalidad Provincial de el Collao - Puno",
        image: "/assets/index/municipalidades/EL-COLLAO-ILAVE.png",
        text: "Implementación que triplicó la eficiencia en emisión de certificados y partidas digitales. Procesos optimizados y mayor transparencia en la gestión.",
      },
      modal6: {
        title: "Municipalidad Provincial de Paita - Piura",
        image: "/assets/index/municipalidades/PAITA.png",
        text: "Solución integral que mejoró la transparencia y accesibilidad de los servicios municipales. Digitalización exitosa de archivos históricos.",
      },
    };

    const carousel = document.getElementById("carousel");
    const indicatorsContainer = document.getElementById("indicators");
    const prevButton = document.getElementById("prev");
    const nextButton = document.getElementById("next");
    const modalOverlay = document.getElementById("modal-overlay");
    const modalClose = document.getElementById("modal-close");
    const modalImg = document.getElementById("modal-img");
    const modalTitle = document.getElementById("modal-title");
    const modalText = document.getElementById("modal-text");

    if (!carousel || !indicatorsContainer || !prevButton || !nextButton || !modalOverlay) {
      return;
    }

    const totalItems = municipalidadesData.length;
    let currentIndex = 0;
    let autoSlideInterval: NodeJS.Timeout;

    // Create carousel items
    const createCarouselItems = () => {
      carousel.innerHTML = "";
      indicatorsContainer.innerHTML = "";

      for (let i = 0; i < totalItems; i++) {
        const item = document.createElement("div");
        item.className = "carousel-item";
        item.setAttribute("data-modal", municipalidadesData[i].id);

        const img = document.createElement("img");
        img.src = municipalidadesData[i].image;
        img.alt = municipalidadesData[i].title;
        img.className = "carousel-img";

        const caption = document.createElement("div");
        caption.className = "carousel-caption";

        const title = document.createElement("h3");
        title.textContent = municipalidadesData[i].title;

        const description = document.createElement("p");
        description.textContent = municipalidadesData[i].description;

        caption.appendChild(title);
        caption.appendChild(description);
        item.appendChild(img);
        item.appendChild(caption);
        carousel.appendChild(item);

        // Create indicators
        const indicator = document.createElement("div");
        indicator.className = "indicator";
        if (i === 0) indicator.classList.add("active");
        indicator.addEventListener("click", () => {
          stopAutoSlide();
          goToSlide(i);
          startAutoSlide();
        });
        indicatorsContainer.appendChild(indicator);
      }

      updateCarousel();
    };

    // Update carousel
    const updateCarousel = () => {
      const items = document.querySelectorAll(".carousel-item");
      const indicators = document.querySelectorAll(".indicator");

      items.forEach((item, index) => {
        let position = index - currentIndex;

        if (position < -totalItems / 2) position += totalItems;
        if (position > totalItems / 2) position -= totalItems;

        if (position === 0) {
          (item as HTMLElement).style.transform = "translateX(-50%) scale(1)";
          (item as HTMLElement).style.opacity = "1";
          (item as HTMLElement).style.zIndex = "5";
          (item as HTMLElement).style.filter = "blur(0)";
          item.classList.add("active");
        } else if (position === -1 || position === 1) {
          const translateX = position * 300;
          (item as HTMLElement).style.transform = `translateX(calc(-50% + ${translateX}px)) scale(0.9)`;
          (item as HTMLElement).style.opacity = "0.8";
          (item as HTMLElement).style.zIndex = "4";
          (item as HTMLElement).style.filter = "blur(1px)";
          item.classList.remove("active");
        } else {
          (item as HTMLElement).style.transform = "translateX(calc(-50% + 800px)) scale(0.8)";
          (item as HTMLElement).style.opacity = "0";
          (item as HTMLElement).style.zIndex = "2";
          (item as HTMLElement).style.filter = "blur(3px)";
          item.classList.remove("active");
        }
      });

      indicators.forEach((indicator, index) => {
        if (index === currentIndex) {
          indicator.classList.add("active");
        } else {
          indicator.classList.remove("active");
        }
      });
    };

    // Go to slide
    const goToSlide = (index: number) => {
      currentIndex = index;
      if (currentIndex < 0) currentIndex = totalItems - 1;
      if (currentIndex >= totalItems) currentIndex = 0;
      updateCarousel();
    };

    // Open modal
    const openModal = (modalId: string) => {
      const data = modalData[modalId];

      if (data && modalImg && modalTitle && modalText) {
        modalImg.src = data.image;
        modalImg.alt = data.title;
        modalTitle.textContent = data.title;
        modalText.textContent = data.text;

        modalOverlay.classList.add("active");
        document.body.style.overflow = "hidden";
      }
    };

    // Close modal
    const closeModal = () => {
      modalOverlay.classList.remove("active");
      document.body.style.overflow = "auto";
    };

    // Navigation functions
    const nextSlide = () => goToSlide(currentIndex + 1);
    const prevSlide = () => goToSlide(currentIndex - 1);

    // Auto slide
    const startAutoSlide = () => {
      autoSlideInterval = setInterval(nextSlide, 3000);
    };

    const stopAutoSlide = () => {
      clearInterval(autoSlideInterval);
    };

    // Event listeners
    nextButton.addEventListener("click", () => {
      stopAutoSlide();
      nextSlide();
      startAutoSlide();
    });

    prevButton.addEventListener("click", () => {
      stopAutoSlide();
      prevSlide();
      startAutoSlide();
    });

    carousel.addEventListener("click", (e) => {
      const item = (e.target as Element).closest(".carousel-item");
      if (item) {
        const modalId = item.getAttribute("data-modal");
        if (modalId) openModal(modalId);
      }
    });

    if (modalClose) {
      modalClose.addEventListener("click", closeModal);
    }

    modalOverlay.addEventListener("click", (e) => {
      if (e.target === modalOverlay) {
        closeModal();
      }
    });

    carousel.addEventListener("mouseenter", stopAutoSlide);
    carousel.addEventListener("mouseleave", startAutoSlide);

    document.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        stopAutoSlide();
        nextSlide();
        startAutoSlide();
      } else if (e.key === "ArrowLeft") {
        stopAutoSlide();
        prevSlide();
        startAutoSlide();
      } else if (e.key === "Escape") {
        closeModal();
      }
    });

    createCarouselItems();
    startAutoSlide();

    return () => {
      stopAutoSlide();
    };
  }, []);

  // Contact form
  useEffect(() => {
    const contactForm = document.getElementById("contactForm") as HTMLFormElement;
    const confirmationMessage = document.getElementById("confirmationMessage");

    if (!contactForm) return;

    const handleSubmit = (event: Event) => {
      event.preventDefault();

      const nombre = (document.getElementById("nombre") as HTMLInputElement).value;
      const correo = (document.getElementById("correo") as HTMLInputElement).value;
      const asunto = (document.getElementById("asunto") as HTMLSelectElement).value;
      const mensaje = (document.getElementById("mensaje") as HTMLTextAreaElement).value;

      if (!nombre || !correo || !asunto || !mensaje) {
        alert("Por favor, complete todos los campos obligatorios.");
        return;
      }

      const municipalidad = (document.getElementById("municipalidad") as HTMLInputElement).value;
      const asuntoSelect = document.getElementById("asunto") as HTMLSelectElement;
      const asuntoTexto = asuntoSelect.options[asuntoSelect.selectedIndex].text;

      const cuerpo =
        `Nombre: ${nombre}\n` +
        `Correo: ${correo}\n` +
        `Municipalidad: ${municipalidad}\n` +
        `Asunto: ${asuntoTexto}\n\n` +
        `Mensaje:\n${mensaje}`;

      const asuntoCodificado = encodeURIComponent(asuntoTexto);
      const cuerpoCodificado = encodeURIComponent(cuerpo);

      const gmailLink = `https://mail.google.com/mail/?view=cm&fs=1&to=rs.siamsoft@gmail.com&su=${asuntoCodificado}&body=${cuerpoCodificado}`;

      if (confirmationMessage) {
        confirmationMessage.style.display = "block";
      }

      setTimeout(() => {
        window.open(gmailLink, "_blank");
        contactForm.reset();

        if (confirmationMessage) {
          setTimeout(() => {
            confirmationMessage.style.display = "none";
          }, 5000);
        }
      }, 1000);
    };

    contactForm.addEventListener("submit", handleSubmit);

    return () => {
      contactForm.removeEventListener("submit", handleSubmit);
    };
  }, []);

  // Animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).style.opacity = "1";
          (entry.target as HTMLElement).style.transform = "translateY(0)";
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const elementsToAnimate = document.querySelectorAll(
      ".feature-card, .process-step, .testimonio-card, .hero-text, .hero-visual, .section-title"
    );

    elementsToAnimate.forEach((el) => {
      (el as HTMLElement).style.opacity = "0";
      (el as HTMLElement).style.transform = "translateY(30px)";
      (el as HTMLElement).style.transition = "all 0.6s ease-out";
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div>
      {/* ========== BARRA SOCIAL IZQUIERDA ========== */}
      <div className="social-bar-container">
        <div className="social-bar">
          <a
            href="https://www.facebook.com/SIAMSoftSftwareparamunicipalidades/"
            target="_blank"
            className="social-link social-facebook"
          >
            <i className="fab fa-facebook-f"></i>
            <span className="social-text">Facebook</span>
          </a>
          <a
            href="https://www.tiktok.com/@siamsoft_peru"
            target="_blank"
            className="social-link social-tiktok"
          >
            <i className="fab fa-tiktok"></i>
            <span className="social-text">TikTok</span>
          </a>
          <a
            href="https://x.com/siamsoft"
            target="_blank"
            className="social-link social-twitter"
          >
            <i className="fab fa-twitter"></i>
            <span className="social-text">Twitter</span>
          </a>
          <a
            href="https://www.youtube.com/@siamsoft"
            target="_blank"
            className="social-link social-youtube"
          >
            <i className="fab fa-youtube"></i>
            <span className="social-text">YouTube</span>
          </a>
          <a
            href="https://nixi32.github.io/web/proyecto/prueba.html"
            className="social-link social-web"
          >
            <i className="fas fa-globe"></i>
            <span className="social-text">Web</span>
          </a>
        </div>
      </div>

      {/* ========== BARRA DE NAVEGACIÓN ========== */}
      <nav className="navbar" id="navbar">
        <a href="/" className="logo-container">
          <img
            src="/assets/index/imagenes/logo_empresa.png"
            width="150px"
            alt="Siam Logo"
            className="logo-img"
          />
        </a>

        <ul className="nav-links" id="nav-links">
          <li><a href="#inicio">Inicio</a></li>
          <li><a href="#busqueda">Búsqueda</a></li>
          <li><a href="#caracteristicas">Características</a></li>
          <li><a href="#proceso">Proceso</a></li>
          <li><a href="#testimonios">Testimonios</a></li>
          <li><a href="#contactar">Contactar</a></li>
          <li className="nav-buttons-mobile">
            <Link href="/login" className="nav-btn-mobile nav-btn-login">
              Iniciar Sesión
            </Link>
          </li>
          <li className="nav-buttons-mobile">
            <Link href="/register" className="nav-btn-mobile nav-btn-register">
              Registrarse
            </Link>
          </li>
        </ul>

        <div className="nav-buttons">
          <Link href="/login" className="nav-btn nav-btn-login">
            Iniciar Sesión
          </Link>
          <Link href="/register" className="nav-btn nav-btn-register">
            Registrarse
          </Link>
        </div>

        <div className="hamburger-menu" id="hamburger-menu">
          <div className="bar"></div>
          <div className="bar"></div>
          <div className="bar"></div>
        </div>
      </nav>

      {/* ========== HERO SECTION ========== */}
      <section className="hero" id="inicio">
        <div className="container hero-content">
          <div className="hero-text">
            <h1>Modernice el Registro Civil de su Municipalidad</h1>
            <p>
              Sistema integral de gestión digital con integración RENIEC, firmas
              digitales y automatización completa de procesos. Diseñado
              específicamente para la administración pública
            </p>
            <div className="hero-actions">
              <a
                href="https://wa.me/51996909051?text=Hola,%20deseo%20más%20información%20Sobre%20el%20Software%20de%20Registro%20Civil"
                target="_blank"
                className="btn"
              >
                <i className="fas fa-calendar-check"></i> Contáctanos
              </a>
              <a href="#caracteristicas" className="btn btn-outline">
                <i className="fas fa-play-circle"></i> Conocer más
              </a>
            </div>
          </div>
          <div className="hero-visual">
            <div className="image-preview">
              <img
                src="/assets/index/hero/acta-matrimonio.png"
                alt="Sistema SIAM 2025 - Registro Civil Digital"
                className="hero-image"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ========== SECCIÓN QUÉ ES REGISTRO CIVIL ========== */}
      <section className="section">
        <div className="container" style={{textAlign: 'center'}}>
          <h1>¿Qué es el Registro Civil Municipal?</h1>
          <br />
          <p style={{textAlign: 'justify'}}>
            El Registro Civil es el sistema oficial que documenta los hechos y
            actos relativos al estado civil de las personas, como nacimientos,
            defunciones, matrimonios y otros eventos vitales. Es fundamental para
            garantizar los derechos ciudadanos y la identidad legal de las
            personas.
          </p>
          <p style={{textAlign: 'justify'}}>
            Nuestro software está diseñado específicamente para optimizar la
            gestión del Registro Civil municipal, permitiendo un control eficiente
            de actas, integración con firmas digitales, generación de documentos
            oficiales en PDF y un repositorio centralizado de toda la
            documentación.
          </p>
        </div>
      </section>

      {/* ========== BÚSQUEDA BÁSICA ========== */}
      <section className="section" id="busqueda" style={{background: 'var(--light)'}}>
        <div className="container" style={{textAlign: 'center'}}>
          <h2 style={{color: 'var(--dark)'}}>Búsqueda Rápida de Registros</h2>
          <p>Consulta básica de información pública verificada (DNI + Nombre obligatorios)</p>

          <div style={{maxWidth: '600px', margin: '0 auto', background: 'white', padding: '2rem', borderRadius: '16px', boxShadow: 'var(--shadow-md)'}}>
            <form onSubmit={handleSearch}>
              <div style={{marginBottom: '1rem'}}>
                <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: 'bold'}}>DNI *</label>
                <input
                  type="text"
                  name="dni"
                  value={searchData.dni}
                  onChange={handleChange}
                  placeholder="8 dígitos"
                  maxLength={8}
                  style={{width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px'}}
                  required
                />
              </div>

              <div style={{marginBottom: '1rem'}}>
                <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: 'bold'}}>Nombre *</label>
                <input
                  type="text"
                  name="nombre"
                  value={searchData.nombre}
                  onChange={handleChange}
                  placeholder="Ej: JUAN CARLOS (obligatorio)"
                  style={{width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px'}}
                  required
                />
              </div>

              <div style={{marginBottom: '1rem'}}>
                <label style={{display: 'block', marginBottom: '0.5rem', fontWeight: 'bold'}}>Tipo de Documento</label>
                <select
                  name="tipoDocumento"
                  value={searchData.tipoDocumento}
                  onChange={handleChange}
                  style={{width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px'}}
                >
                  <option value="nacimiento">Acta de Nacimiento</option>
                  <option value="matrimonio">Acta de Matrimonio</option>
                  <option value="defuncion">Acta de Defunción</option>
                  <option value="otros">Otros Documentos</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading || serverStatus === 'offline'}
                style={{
                  width: '100%',
                  padding: '1rem',
                  background: loading || serverStatus === 'offline' ? '#ccc' : 'var(--primary)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 'bold',
                  cursor: loading || serverStatus === 'offline' ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? 'Buscando...' : serverStatus === 'offline' ? 'Sistema Offline' : 'Buscar'}
              </button>
            </form>

            {showResults && searchResults && (
              <div id="resultados-busqueda" style={{marginTop: '2rem'}}>
                {searchResults.success && searchResults.encontrado ? (
                  <div style={{background: '#d4edda', padding: '1rem', borderRadius: '8px', marginBottom: '1rem'}}>
                    <h3>Registro Encontrado</h3>
                    <p>{searchResults.mensaje}</p>
                    <div style={{display: 'flex', gap: '1rem', marginTop: '1rem'}}>
                      <Link href="/login" style={{background: '#007bff', color: 'white', padding: '0.5rem 1rem', borderRadius: '4px', textDecoration: 'none'}}>Acceso Seguro</Link>
                      <Link href="/register" style={{background: '#28a745', color: 'white', padding: '0.5rem 1rem', borderRadius: '4px', textDecoration: 'none'}}>Registrarse</Link>
                    </div>
                  </div>
                ) : (
                  <div style={{background: '#f8d7da', padding: '1rem', borderRadius: '8px'}}>
                    <p>{searchResults.mensaje}</p>
                    <button onClick={realizarNuevaBusqueda} style={{marginTop: '0.5rem', background: '#dc3545', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer'}}>
                      Nueva Búsqueda
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ========== FEATURES SECTION ========== */}
      <section className="features" id="caracteristicas">
        <div className="container">
          <div className="section-title">
            <h2>Tecnología Avanzada para Gestión Pública</h2>
            <p>
              Características diseñadas específicamente para optimizar la gestión
              del Registro Civil municipal
            </p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-database"></i>
              </div>
              <h3>Integración RENIEC</h3>
              <p>
                Conexión en tiempo real con la base de datos nacional para
                validación automática con 0% margen de error.
              </p>
              <a href="integracion-reniec.html">
                <button className="feature-btn">Ver integración</button>
              </a>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-bolt"></i>
              </div>
              <h3>Procesos Automatizados</h3>
              <p>
                Registro e impresión de actas en 2 minutos con flujos de trabajo
                completamente automatizados.
              </p>
              <a href="procesos-automatizados.html">
                <button className="feature-btn">Ver procesos</button>
              </a>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-file-signature"></i>
              </div>
              <h3>Firmas Digitales</h3>
              <p>
                Sistema de firmas digitales integrado para máxima seguridad y
                validez legal de documentos.
              </p>
              <a href="firmas-digitales.html">
                <button className="feature-btn">Ver firmas</button>
              </a>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-cloud-upload-alt"></i>
              </div>
              <h3>Digitalización Inteligente</h3>
              <p>
                Escaneo y almacenamiento en la nube con búsqueda instantánea en
                archivos digitalizados.
              </p>
              <a href="digitalizacion-inteligente.html">
                <button className="feature-btn">Ver digitalización</button>
              </a>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-mobile-alt"></i>
              </div>
              <h3>Envío Multiplataforma</h3>
              <p>
                Distribución de partidas por correo, WhatsApp y otras plataformas
                digitales.
              </p>
              <a href="envio-multiplataforma.html">
                <button className="feature-btn">Ver envíos</button>
              </a>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-chart-line"></i>
              </div>
              <h3>Analíticas Avanzadas</h3>
              <p>
                Dashboard con métricas y reportes para toma de decisiones basada
                en datos.
              </p>
              <a href="analiticas-avanzadas.html">
                <button className="feature-btn">Ver analíticas</button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ========== PROCESS SECTION ========== */}
      <section className="process" id="proceso">
        <div className="container">
          <div className="section-title">
            <h2>Implementación Rápida y Eficiente</h2>
            <p>
              Proceso optimizado para una transición sin problemas hacia la
              digitalización completa
            </p>
          </div>
          <div className="process-steps">
            <div className="process-step">
              <div className="step-number">1</div>
              <h3>Evaluación y Planificación</h3>
              <p>
                Análisis detallado de necesidades y configuración personalizada
                para su municipalidad.
              </p>
            </div>
            <div className="process-step">
              <div className="step-number">2</div>
              <h3>Instalación y Configuración</h3>
              <p>
                Implementación remota del sistema con integración completa a sus
                procesos actuales.
              </p>
            </div>
            <div className="process-step">
              <div className="step-number">3</div>
              <h3>Capacitación Especializada</h3>
              <p>
                Entrenamiento completo del personal con manuales y soporte
                continuo.
              </p>
            </div>
            <div className="process-step">
              <div className="step-number">4</div>
              <h3>Digitalización y Migración</h3>
              <p>
                Transferencia segura de archivos históricos y puesta en producción
                del sistema.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========== MUNICIPALIDADES ========== */}
      <section className="municipalidades">
        <div className="container">
          <div className="section-title">
            <h2>Municipalidades de Confianza</h2>
            <p>
              07 ultimas Municipalidades implementadas con el software de Registro
              Civil:
            </p>
          </div>

          {/* Carrusel 3D */}
          <div className="carousel-container">
            <div className="carousel" id="carousel">
              {/* Las imágenes se generarán dinámicamente con JavaScript */}
            </div>

            <button className="carousel-control prev" id="prev">
              <i className="fas fa-chevron-left"></i>
            </button>
            <button className="carousel-control next" id="next">
              <i className="fas fa-chevron-right"></i>
            </button>
          </div>

          <div className="carousel-indicators" id="indicators">
            {/* Los indicadores se generarán dinámicamente con JavaScript */}
          </div>
        </div>
      </section>

      {/* Modal Structure */}
      <div id="modal-overlay" className="modal-overlay">
        <div className="modal-container">
          <button className="modal-close" id="modal-close">&times;</button>
          <div className="modal-content">
            <img id="modal-img" src="/assets/index/imagenes/logo_empresa.png" alt="Modal Image" className="modal-img" />
            <div className="modal-text-content">
              <h2 id="modal-title" className="modal-title"></h2>
              <p id="modal-text" className="modal-text"></p>
            </div>
          </div>
        </div>
      </div>

      {/* ========== TESTIMONIOS SECTION ========== */}
      <section className="testimonios-section" id="testimonios">
        <div className="container">
          <h2 className="testimonios-title">Testimonios Destacados</h2>

          <p className="testimonios-intro">
            Conoce la experiencia de quienes ya utilizan nuestro software
          </p>

          <div className="testimonios-grid">
            {/* Testimonio 1 */}
            <div className="testimonio-card">
              <i className="fas fa-quote-right quote-icon"></i>

              <div className="rating">
                <i className="fas fa-star star"></i>
                <i className="fas fa-star star"></i>
                <i className="fas fa-star star"></i>
                <i className="fas fa-star star"></i>
                <i className="fas fa-star star"></i>
              </div>

              <p className="testimonio-text">
                "La implementación del software de Registro Civil ha transformado
                completamente nuestro trabajo. Ahora emitimos partidas en minutos
                en lugar de horas, y la integración con firmas digitales nos ha
                dado una seguridad documental."
              </p>

              <div className="testimonio-author-info">
                <img
                  src="/assets/index/testimonios/edisson.webp"
                  alt="Edison Orosco Castillo"
                  className="testimonio-image"
                />
                <h5 className="testimonio-author">Adm. Edison Orosco Castillo</h5>
                <p className="testimonio-position">
                  Especialista en Gestión Tributaria Municipal
                </p>
              </div>
            </div>

            {/* Testimonio 2 */}
            <div className="testimonio-card">
              <i className="fas fa-quote-right quote-icon"></i>

              <div className="rating">
                <i className="fas fa-star star"></i>
                <i className="fas fa-star star"></i>
                <i className="fas fa-star star"></i>
                <i className="fas fa-star star"></i>
                <i className="fas fa-star star"></i>
              </div>

              <p className="testimonio-text">
                "El repositorio centralizado ha sido fundamental para organizar
                nuestros archivos históricos. Ahora podemos acceder a cualquier
                acta en segundos, lo que ha mejorado enormemente nuestra capacidad
                de respuesta a los ciudadanos."
              </p>

              <div className="testimonio-author-info">
                <img
                  src="/assets/index/testimonios/cesar.webp"
                  alt="Cesar Romero Verde"
                  className="testimonio-image"
                />
                <h5 className="testimonio-author">Econ. Cesar Romero Verde</h5>
                <p className="testimonio-position">
                  Especialista en Gestión Municipal
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== CONTACTO ========== */}
      <section className="section contact" id="contactar">
        <div className="section-title2">
          <h2>Contacto</h2>
          <p>¿Tienes alguna pregunta? No dudes en contactarnos.</p>
        </div>

        <div className="contact-container">
          <div className="contact-info">
            <h3>Información de Contacto</h3>
            <p>
              Estamos aquí para ayudarte. Completa el formulario y nos pondremos
              en contacto contigo lo antes posible.
            </p>

            <div className="contact-details">
              <div className="contact-item">
                <div className="contact-icon">📧</div>
                <div className="contact-text">
                  <h4>Email</h4>
                  <a
                    href="https://mail.google.com/mail/u/0/?fs=1&to=rs.siamsoft@gmail.com&su=Consulta&body=Hola,+me+gustar%C3%ADa+obtener+m%C3%A1s+informaci%C3%B3n&tf=cm"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    rs.siamsoft@gmail.com
                  </a>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">📱</div>
                <div className="contact-text">
                  <h4>Teléfono</h4>
                  <a
                    href="https://wa.me/51996909051?text=hola,%20deseo%20más%20información"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    +51 996 909 051
                  </a>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">📍</div>
                <div className="contact-text">
                  <h4>Ubicación</h4>
                  <p>Pasaje Washington Nº107 Urb. Amauta</p>
                </div>
              </div>
            </div>

            <div className="social-links">
              <a
                href="https://www.facebook.com/SIAMSoftSftwareparamunicidades/"
                title="Facebook"
                className="social-icon"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="white"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M18 2H15C13.6739 2 12.4021 2.52678 11.4645 3.46447C10.5268 4.40215 10 5.67392 10 7V10H7V14H10V22H14V14H17L18 10H14V7C14 6.73478 14.1054 6.48043 14.2929 6.29289C14.4804 6.10536 14.7348 6 15 6H18V2Z"
                  />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/in/roberto-centeno-chicani-027a6612a/?originalSubdomain=pe"
                title="LinkedIn"
                className="social-icon"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="white"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M16 8C17.5913 8 19.1174 8.63214 20.2426 9.75736C21.3679 10.8826 22 12.4087 22 14V21H18V14C18 13.4696 17.7893 12.9609 17.4142 12.5858C17.0391 12.2107 16.5304 12 16 12C15.4696 12 14.9609 12.2107 14.5858 12.5858C14.2107 12.9609 14 13.4696 14 14V21H10V14C10 12.4087 10.6321 10.8826 11.7574 9.75736C12.8826 8.63214 14.4087 8 16 8Z"
                  />
                  <path d="M6 9H2V21H6V9Z" />
                  <path
                    d="M4 6C5.10457 6 6 5.10457 6 4C6 2.89543 5.10457 2 4 2C2.89543 2 2 4C2 5.10457 3.89543 6 4 6Z"
                  />
                </svg>
              </a>
              <a
                href="https://x.com/siamsoft"
                title="Twitter"
                className="social-icon"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="white"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M23 3C22.0424 3.67548 20.9821 4.19211 19.86 4.53C19.2577 3.83751 18.4573 3.34669 17.567 3.12393C16.6767 2.90116 15.7395 2.9572 14.8821 3.28445C14.0247 3.61171 13.2884 4.19440 12.773 4.95372C12.2575 5.71303 11.9877 6.61234 12 7.53V8.53C10.2426 8.57557 8.50127 8.18581 6.93101 7.39545C5.36074 6.60508 4.01032 5.43864 3 4C3 4 -1 13 8 17C5.94053 18.398 3.48716 19.0989 1 19C10 24 21 19 21 7.5C20.9991 7.22145 20.9723 6.94359 20.92 6.67C21.9406 5.66349 22.6608 4.39271 23 3V3Z"
                  />
                </svg>
              </a>
            </div>
          </div>

          <div className="form-container">
            <form id="contactForm">
              <div className="form-group">
                <label htmlFor="nombre" className="required">Nombre Completo</label>
                <input type="text" id="nombre" required />
              </div>

              <div className="form-group">
                <label htmlFor="correo" className="required">Correo Electrónico</label>
                <input type="email" id="correo" required />
              </div>

              <div className="form-group">
                <label htmlFor="municipalidad">Municipalidad</label>
                <input type="text" id="municipalidad" />
              </div>

              <div className="form-group">
                <label htmlFor="asunto" className="required">Asunto</label>
                <select id="asunto" required defaultValue="">
                  <option value="" disabled>Seleccione un tema</option>
                  <option value="Consulta general">Consulta general</option>
                  <option value="catastro urbano">Catastro urbano</option>
                  <option value="beneficios para la municipalidad">
                    Beneficios para la municipalidad
                  </option>
                  <option value="modulo de rentas municipales">
                    Módulo de rentas municipales
                  </option>
                  <option value="modulo de Caja">Módulo de Caja</option>
                  <option value="modulos de atención ciudadana">
                    Módulos de atención ciudadana
                  </option>
                  <option value="Soporte técnico">Soporte técnico</option>
                  <option value="Facturación">Facturación</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="mensaje" className="required">Mensaje</label>
                <textarea id="mensaje" required></textarea>
              </div>

              <div className="form-group">
                <button type="submit" className="btn-submit">Enviar Mensaje</button>
              </div>
            </form>

            <div id="confirmationMessage" className="confirmation-message">
              ¡Gracias por tu mensaje! Se abrirá tu cliente de correo para
              completar el envío.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}