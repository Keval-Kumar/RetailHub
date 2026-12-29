import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_URL = "https://retailhub-frontend.onrender.com";

const SEO_CONFIG = {
  "/": {
    title: "RetailHub | Everyday Essentials for Your Home",
    description:
      "Shop everyday groceries, personal care and household essentials at RetailHub. Browse products, manage your cart and place convenient cash-on-delivery orders.",
    indexable: true,
  },

  "/login": {
    title: "Login | RetailHub",
    description: "Log in to your RetailHub account.",
    indexable: false,
  },

  "/register": {
    title: "Create Account | RetailHub",
    description: "Create your RetailHub customer account.",
    indexable: false,
  },

  "/checkout": {
    title: "Checkout | RetailHub",
    description: "Complete your RetailHub order.",
    indexable: false,
  },

  "/orders": {
    title: "My Orders | RetailHub",
    description: "View your RetailHub order history.",
    indexable: false,
  },

  "/admin": {
    title: "Admin Dashboard | RetailHub",
    description: "RetailHub administration dashboard.",
    indexable: false,
  },

  "/admin/products": {
    title: "Manage Products | RetailHub",
    description: "Manage RetailHub products.",
    indexable: false,
  },
};

function updateMeta(name, content) {
  let element = document.head.querySelector(`meta[name="${name}"]`);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("name", name);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function updateProperty(property, content) {
  let element = document.head.querySelector(`meta[property="${property}"]`);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("property", property);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function updateCanonical(url) {
  let element = document.head.querySelector('link[rel="canonical"]');

  if (!url) {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }

  element.setAttribute("href", url);
}

function RouteSEO() {
  const { pathname } = useLocation();

  useEffect(() => {
    const config = SEO_CONFIG[pathname] || {
      title: "Page Not Found | RetailHub",
      description: "The requested RetailHub page was not found.",
      indexable: false,
    };

    document.title = config.title;

    updateMeta("description", config.description);

    updateMeta(
      "robots",
      config.indexable ? "index, follow" : "noindex, nofollow",
    );

    updateProperty("og:title", config.title);
    updateProperty("og:description", config.description);

    updateProperty("og:type", "website");

    updateCanonical(config.indexable ? `${SITE_URL}/` : null);
  }, [pathname]);

  return null;
}

export default RouteSEO;
