import Controller from "hmpo-form-wizard/lib/controller/index.js";
import LOGGER, { logError } from "../../../utils/logger.js";

export class LicenceIssuerController extends Controller {
  async saveValues(req, res, next) {
    try {
      req.sessionModel.reset();
      LOGGER.info("user submitting licence issuer");
      req.sessionModel.set("noLicence", undefined);

      const action = req.form.values.licenceIssuer;
      req.sessionModel.set("licenceIssuer", action);
      req.sessionModel.set("issuerDependent", action);

      switch (action) {
        case "noLicence": {
          LOGGER.info(
            "licence-issuer: user has no licence, routing back to IPVCore"
          );
          req.sessionModel.set("noLicence", true);
          return next();
        }
        case "DVLA": {
          LOGGER.info(
            "licence-issuer: user selected DVLA, redirecting to driving licence details"
          );
          return next();
        }
        case "DVA": {
          LOGGER.info(
            "licence-issuer: user selected DVA, redirecting to driving licence details"
          );
          return next();
        }
      }
      return next(new Error(`invalid action: ${action}`));
    } catch (err) {
      logError(req, err, { message: "licence-issuer: request failed" });
      return next(err);
    }
  }
}
