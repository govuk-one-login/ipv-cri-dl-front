import Controller from "hmpo-form-wizard/lib/controller/index.js";
import LOGGER from "../../../utils/logger.js";

export class ConsentController extends Controller {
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
