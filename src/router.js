import { setScenarioHeader } from "@govuk-one-login/di-ipv-cri-common-express/lib/scenario-headers.js";
import { customFetchMiddleware } from "@govuk-one-login/di-ipv-cri-common-express/lib/custom-fetch.js";
import { oauth2Router } from "@govuk-one-login/di-ipv-cri-common-express/routes/oauth2/index.js";
import { redirectAsErrorToCallback } from "@govuk-one-login/di-ipv-cri-common-express/lib/error-handling.js";
import {
  frontendUiMiddlewareIdentityBypass,
  locals
} from "@govuk-one-login/frontend-ui";
import wizard from "hmpo-form-wizard";
import { steps } from "./app/driving-licence/steps.js";
import { fields } from "./app/driving-licence/fields.js";
import { featureSet } from "./app/driving-licence/feature-sets.js";

export const routerConfig = {
  configureRouter: (router) => {
    router.use(locals.getGTM);
    router.use(frontendUiMiddlewareIdentityBypass);
    router.use(locals.getDeviceIntelligence);
    router.use(setScenarioHeader);
    router.use(customFetchMiddleware);
    router.use(featureSet);

    router.use("/oauth2", oauth2Router);

    const wizardOptions = {
      name: "cri-driving-licence-front",
      journeyName: "drivingLicence",
      templatePath: "driving-licence"
    };

    router.use(wizard(steps, fields, wizardOptions));

    router.use(redirectAsErrorToCallback);

    return router;
  }
};
