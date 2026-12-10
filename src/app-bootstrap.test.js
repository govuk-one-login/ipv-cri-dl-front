import path from "node:path";
import esmock from "esmock";
import * as frontendUi from "@govuk-one-login/frontend-ui";

describe("app-bootstrap", () => {
  const sandbox = sinon.createSandbox();

  // every value is distinct so a value passed to the wrong setting fails
  const appConfig = {
    API: {
      BASE_URL: "API_BASE_URL",
      PATHS: { SESSION: "API_SESSION", AUTHORIZATION: "API_AUTHORIZATION" }
    },
    APP: {
      PATHS: { DRIVING_LICENCE: "ENTRYPOINT" },
      GTM: {
        GA4_ID: "GA4_ID",
        ANALYTICS_COOKIE_DOMAIN: "ANALYTICS_COOKIE_DOMAIN",
        GA4_ENABLED: "GA4_ENABLED",
        ANALYTICS_DATA_SENSITIVE: "ANALYTICS_DATA_SENSITIVE",
        GA4_PAGE_VIEW_ENABLED: "GA4_PAGE_VIEW_ENABLED",
        GA4_FORM_RESPONSE_ENABLED: "GA4_FORM_RESPONSE_ENABLED",
        GA4_FORM_ERROR_ENABLED: "GA4_FORM_ERROR_ENABLED",
        GA4_FORM_CHANGE_ENABLED: "GA4_FORM_CHANGE_ENABLED",
        GA4_NAVIGATION_ENABLED: "GA4_NAVIGATION_ENABLED",
        GA4_SELECT_CONTENT_ENABLED: "GA4_SELECT_CONTENT_ENABLED"
      },
      LANGUAGE_TOGGLE_DISABLED: false,
      DEVICE_INTELLIGENCE_ENABLED: "DEVICE_INTELLIGENCE_ENABLED",
      DEVICE_INTELLIGENCE_DOMAIN: "DEVICE_INTELLIGENCE_DOMAIN"
    }
  };

  let app;
  let router;
  let nunjucks;
  let appSetup;
  let setI18n;
  let localsMiddleware;
  let settings;
  let configureRouter;
  let isDynamo;
  let getRedisConfig;

  const createApp = async () => {
    const module = await esmock("./app-bootstrap.js", {
      "@govuk-one-login/di-ipv-cri-common-express/bootstrap/index.js": {
        appSetup
      },
      "@govuk-one-login/di-ipv-cri-common-express/lib/i18next/index.js": {
        setI18n
      },
      "@govuk-one-login/di-ipv-cri-common-express/lib/redis.js": {
        getRedisConfig
      },
      "@govuk-one-login/frontend-ui": {
        ...frontendUi,
        localsMiddleware,
        settings
      },
      "@govuk-one-login/frontend-vital-signs": {
        frontendVitalSignsInitFromApp: sandbox.stub()
      },
      "./lib/config.js": { default: appConfig },
      "./session-config.js": {
        sessionConfig: {
          createSessionConfig: () => ({ cookieName: "service_session" }),
          isDynamo
        }
      },
      "./router.js": { routerConfig: { configureRouter } }
    });

    return module.createApp();
  };

  beforeEach(() => {
    nunjucks = { addGlobal: sandbox.stub() };
    app = {
      set: sandbox.stub(),
      use: sandbox.stub(),
      get: sandbox.stub()
    };
    app.get.withArgs("nunjucks").returns(nunjucks);
    router = { use: sandbox.stub() };
    appSetup = sandbox.stub().callsFake(async ({ middlewareSetupFn }) => {
      middlewareSetupFn(app);
      return { app, router };
    });
    setI18n = sandbox.stub();
    localsMiddleware = sandbox.stub().returns("localsMiddleware");
    settings = {
      setGTM: sandbox.stub(),
      setDeviceIntelligence: sandbox.stub(),
      setLanguageToggle: sandbox.stub()
    };
    configureRouter = sandbox.stub();
    isDynamo = sandbox.stub().returns(true);
    getRedisConfig = sandbox.stub().returns("redisConfig");
  });

  afterEach(() => sandbox.restore());

  it("returns the app and router from common express", async () => {
    const result = await createApp();

    expect(result).to.deep.equal({ app, router });
  });

  it("passes the application config to common express", async () => {
    await createApp();

    expect(appSetup).to.have.been.calledOnceWith(
      sinon.match({
        config: { APP_ROOT: import.meta.dirname },
        port: false,
        session: { cookieName: "service_session" },
        helmet: sinon.match.has("contentSecurityPolicy"),
        redis: false,
        urls: {
          public: "/public",
          publicImages: "/public/images"
        },
        publicDirs: ["../dist/public"],
        publicImagesDirs: ["../dist/public/images"],
        views: [path.resolve("node_modules/@govuk-one-login/"), "views"],
        middlewareSetupFn: sinon.match.func,
        overloadProtection: sinon.match.object
      })
    );
  });

  it("uses redis for sessions when dynamo is not configured", async () => {
    isDynamo.returns(false);

    await createApp();

    expect(appSetup).to.have.been.calledWith(
      sinon.match({ redis: "redisConfig" })
    );
  });

  it("sets API and OAuth config", async () => {
    await createApp();

    expect(app.set).to.have.been.calledWith("API.BASE_URL", "API_BASE_URL");
    expect(app.set).to.have.been.calledWith("API.PATHS.SESSION", "API_SESSION");
    expect(app.set).to.have.been.calledWith(
      "API.PATHS.AUTHORIZATION",
      "API_AUTHORIZATION"
    );
    expect(app.set).to.have.been.calledWith(
      "APP.PATHS.ENTRYPOINT",
      "ENTRYPOINT"
    );
  });

  it("sets GTM config", async () => {
    await createApp();

    expect(settings.setGTM).to.have.been.calledOnceWithExactly({
      app,
      ga4ContainerId: "GA4_ID",
      analyticsCookieDomain: "ANALYTICS_COOKIE_DOMAIN",
      ga4Enabled: "GA4_ENABLED",
      ga4PageViewEnabled: "GA4_PAGE_VIEW_ENABLED",
      ga4FormResponseEnabled: "GA4_FORM_RESPONSE_ENABLED",
      ga4FormErrorEnabled: "GA4_FORM_ERROR_ENABLED",
      ga4FormChangeEnabled: "GA4_FORM_CHANGE_ENABLED",
      ga4NavigationEnabled: "GA4_NAVIGATION_ENABLED",
      ga4SelectContentEnabled: "GA4_SELECT_CONTENT_ENABLED",
      analyticsDataSensitive: "ANALYTICS_DATA_SENSITIVE"
    });
  });

  it("sets Device Intelligence config", async () => {
    await createApp();

    expect(settings.setDeviceIntelligence).to.have.been.calledOnceWithExactly({
      app,
      deviceIntelligenceEnabled: "DEVICE_INTELLIGENCE_ENABLED",
      deviceIntelligenceDomain: "DEVICE_INTELLIGENCE_DOMAIN"
    });
  });

  it("shows the Language Toggle when it is not disabled", async () => {
    await createApp();

    expect(settings.setLanguageToggle).to.have.been.calledOnceWithExactly({
      app,
      showLanguageToggle: true
    });
  });

  it("hides the Language Toggle when it is disabled", async () => {
    appConfig.APP.LANGUAGE_TOGGLE_DISABLED = true;

    try {
      await createApp();
    } finally {
      appConfig.APP.LANGUAGE_TOGGLE_DISABLED = false;
    }

    expect(settings.setLanguageToggle).to.have.been.calledOnceWithExactly({
      app,
      showLanguageToggle: false
    });
  });

  it("adds the getContext nunjucks global", async () => {
    await createApp();

    expect(nunjucks.addGlobal).to.have.been.calledWith(
      "getContext",
      sinon.match.func
    );
  });

  it("registers the routes on the router", async () => {
    await createApp();

    expect(configureRouter).to.have.been.calledOnceWithExactly(router);
  });

  describe("middlewareSetupFn", () => {
    it("sets up i18next at app level", async () => {
      await createApp();

      expect(setI18n).to.have.been.calledOnceWithExactly({
        router: app,
        config: { secure: true, cookieDomain: "ANALYTICS_COOKIE_DOMAIN" }
      });
    });

    it("sets up frontend-ui locals after i18next", async () => {
      await createApp();

      expect(localsMiddleware).to.have.been.calledWith(app, nunjucks);
      const localsUse = app.use.withArgs("localsMiddleware");
      expect(localsUse).to.have.been.calledOnce;
      expect(setI18n).to.have.been.calledBefore(localsUse);
    });

    it("sets language toggle locals after i18next", async () => {
      await createApp();

      const toggleUse = app.use.withArgs(frontendUi.locals.getLanguageToggle);
      expect(toggleUse).to.have.been.calledOnce;
      expect(setI18n).to.have.been.calledBefore(toggleUse);
    });
  });
});
