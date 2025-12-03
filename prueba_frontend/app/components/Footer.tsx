// components/Footer.tsx
'use client';

import React from 'react';
import { usePathname } from 'next/navigation';

const Footer = () => {
  const pathname = usePathname();

  // Solo mostrar footer en la página principal
  if (pathname !== '/') {
    return null;
  }

  return (
    <footer>
      <div className="container">
        <div className="footer-content">
          <div className="footer-column">
            <h3>SIAMsoft</h3>
            <p>
              Sistema integral de Administración Municipal-Transformando la
              gestión pública local a través de tecnología moderna y adaptada.
            </p>
            <div className="footer-social-links">
              <a
                href="https://www.facebook.com/SIAMSoftSftwareparamunicipalidades/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="fab fa-facebook-f"></i>
              </a>
              <a
                href="https://www.linkedin.com/in/roberto-centeno-chicani-027a6612a/?originalSubdomain=pe"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="fab fa-linkedin-in"></i>
              </a>
              <a href="https://x.com/siamsoft" target="_blank" rel="noopener noreferrer">
                <i className="fab fa-twitter"></i>
              </a>
            </div>
          </div>

          <div className="footer-column">
            <h3>Módulos</h3>
            <ul className="footer-links">
              <li>
                <a
                  href="https://nixi32.github.io/gestion_tributaria/pagina_siam/index.html"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Gestión Tributaria y Caja
                </a>
              </li>
              <li>
                <a href="https://shisui9569.github.io/urbano/catastro/cat.html" target="_blank" rel="noopener noreferrer">
                  Catastro Urbano
                </a>
              </li>
              <li>
                <a href="https://shisui9569.github.io/planilla/planillas/index.html" target="_blank" rel="noopener noreferrer">
                  Control de Asistencia y Planillas
                </a>
              </li>
              <li>
                <a href="https://siamsoftempresa.github.io/proyecto1/tramite-documentario/index.html" target="_blank" rel="noopener noreferrer">
                  Trámite Documentario
                </a>
              </li>
              <li>
                <a href="https://siamsoftempresa.github.io/proyecto2/archivo-central/index.html" target="_blank" rel="noopener noreferrer">
                  Archivo Central
                </a>
              </li>
              <li>
                <a href="https://siamsoftempresa.github.io/proyecto3/vaso-leche/index.html" target="_blank" rel="noopener noreferrer">
                  Vaso de Leche
                </a>
              </li>
              <li>
                <a href="https://siamsoftempresa.github.io/proyecto4/registro-civil/index.html" target="_blank" rel="noopener noreferrer">
                  Registro Civil
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-column">
            <h3>Enlaces Rápidos</h3>
            <ul className="footer-links">
              <li><a href="#inicio">Inicio</a></li>
              <li><a href="#busqueda">Búsqueda</a></li>
              <li><a href="#caracteristicas">Características</a></li>
              <li><a href="#proceso">Proceso</a></li>
              <li><a href="#testimonios">Testimonios</a></li>
              <li><a href="#contactar">Contactar</a></li>
            </ul>
          </div>

          <div className="footer-column">
            <h3>Contacto</h3>
            <p>
              <i className="fas fa-map-marker-alt"></i> Pasaje Washington Nº107
              Urb.Amauta
            </p>
            <p><i className="fas fa-phone"></i> +51 996 909 051</p>
            <p><i className="fas fa-envelope"></i> rs.siamsoft@gmail.com</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2025 SIAMsoft. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;