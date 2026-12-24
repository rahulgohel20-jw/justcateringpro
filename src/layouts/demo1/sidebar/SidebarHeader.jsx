import React, { forwardRef, Fragment } from "react";
import { Link } from "react-router-dom";
import { useDemo1Layout } from "../";
import { toAbsoluteUrl } from "@/utils";
import { SidebarToggle } from "./";

const getSoftType = () => {
  try {
    const auth = JSON.parse(localStorage.getItem("auth-storage"));
    return auth?.state?.user?.softType || "jcx";
  } catch {
    return "jcx";
  }
};

const LOGO_MAP = {
  jcx: {
    default: "/images/Just_Catering_Christmas_Snowflakes.svg",
    monogram: "/images/Analysis output 1.png",
    defaultWhite: "/images/logo_white.svg",
    monogramWhite: "/images/monogram_white.svg",
  },
  justbanq: {
    default: "/images/just_banq_logo.png",
    monogram: "/images/monogram_christmas_new.png",
    defaultWhite: "/images/logo_white.svg",
    monogramWhite: "/images/logo_big_ribbon.svg",
  },
  jcxpro: {
    default: "/images/Just_Catering_Christmas_Snowflakes.svg",
    monogram: "/images/Analysis output 1.png",
    defaultWhite: "/images/logo_white.svg",
    monogramWhite: "/images/monogram_white.svg",
  },

};


const getLogoSet = () => {
  const softType = getSoftType();
  return LOGO_MAP[softType] || LOGO_MAP.jcx;
};

const SidebarHeader = forwardRef((props, ref) => {
  const { layout } = useDemo1Layout();
  const logos = getLogoSet();

  const lightLogo = () => (
    <Fragment>
      <Link to="/" className="dark:hidden">
        <img
          src={toAbsoluteUrl(logos.default)}
          className="default-logo h-[60px] max-w-none transition-all"
        />
        <img
          src={toAbsoluteUrl(logos.monogram)}
          className="small-logo h-[45px] max-w-none transition-all"
        />
      </Link>
      <Link to="/" className="hidden dark:block">
        <img
          src={toAbsoluteUrl(logos.defaultWhite)}

          className="default-logo h-[80px] max-w-none transition-all"
        />
        <img
          src={toAbsoluteUrl(logos.monogramWhite)}
          className="small-logo h-[52px] max-w-none transition-all"
        />
      </Link>
    </Fragment>
  );

  const darkLogo = () => (
    <Link to="/">
      <img
        src={toAbsoluteUrl(logos.defaultWhite)}
        alt="Logo"
        className="default-logo h-[80px] max-w-none transition-all"
      />
      <img
        src={toAbsoluteUrl(logos.monogramWhite)}
        alt="Logo"
        className={MONOGRAM}
      />
    </Link>
  );

  return (
    <div
      ref={ref}
      className="sidebar-header hidden lg:flex items-center relative justify-between px-3 lg:px-6 shrink-0 transition-all"
    >
      {layout.options.sidebar.theme === "light" ? lightLogo() : darkLogo()}
      <SidebarToggle />
    </div>
  );
});

export { SidebarHeader };