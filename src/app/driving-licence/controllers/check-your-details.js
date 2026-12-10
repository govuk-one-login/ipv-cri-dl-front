import Controller from "hmpo-form-wizard/lib/controller/index.js";
import LOGGER, { logError } from "../../../utils/logger.js";

export class CheckYourDetailsController extends Controller {
  async saveValues(req, res, next) {
    try {
      req.sessionModel.set("detailsNotConfirmed", undefined);
      const action = req.form.values.confirmDetails;

      switch (action) {
        case "detailsNotConfirmed": {
          LOGGER.info(
            "check-your-details: user has indicated details are incorrect, routing back to IPVCore"
          );
          req.sessionModel.set("detailsNotConfirmed", true);
          return next();
        }
        case "detailsConfirmed": {
          LOGGER.info(
            "check-your-details: user has confirmed details, redirecting to driving licence API"
          );
          return next();
        }
      }
      return next(new Error(`invalid action: ${action}`));
    } catch (err) {
      logError(req, err, { message: "check-your-details: request failed" });
      return next(err);
    }
  }
}
