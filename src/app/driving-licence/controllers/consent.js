import wizard from "hmpo-form-wizard";
import LOGGER from "../../../utils/logger.js";

export class ConsentController extends wizard.Controller {
  async saveValues(req, res, next) {
    try {
      return next();
    } catch (err) {
      LOGGER.logError(req, err, {
        messagePrefix: "consent"
      });
      return next(err);
    }
  }
}
