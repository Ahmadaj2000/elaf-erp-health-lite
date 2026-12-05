odoo.define("elaf_erp_health_lite.compat", function (require) {
    "use strict";
    /**
     * Odoo 14 compatibility layer.
     *
     * 14 runs the legacy web client: there is no service-based action registry,
     * no `useService` and no ES modules. The OWL 1 components of the 15.0 code are
     * kept and mounted by a legacy AbstractAction through `ComponentWrapper`.
     * `useLegacyServices` gives a component the small `orm` / `action` /
     * `notification` API the 15.0 code uses, built on the 14 env:
     *  - orm.call      -> env.services.rpc (route /web/dataset/call_kw)
     *  - action.doAction -> OWL `do-action` event, redirected by ComponentWrapper
     *                      to the legacy `do_action` of the action manager
     *  - notification.add -> env.services.notification.notify
     */
    const AbstractAction = require("web.AbstractAction");
    const { ComponentWrapper } = require("web.OwlCompatibility");

    function errorMessage(e, fallback) {
        // 14 rejects RPCs with {message: {code, message, data: {message}}, event}
        if (e && e.event && e.event.preventDefault) {
            e.event.preventDefault(); // we show our own notification, no crash dialog
        }
        const err = e && e.message && typeof e.message === "object" ? e.message : e;
        return (err && err.data && err.data.message) || (err && typeof err.message === "string" && err.message) || fallback;
    }

    function useLegacyServices(component) {
        const env = component.env;
        component.orm = {
            call(model, method, args, kwargs) {
                return env.services.rpc({ model, method, args: args || [], kwargs: kwargs || {} });
            },
        };
        component.action = {
            doAction(action, options) {
                const opts = Object.assign({}, options || {});
                if (opts.onClose) {
                    opts.on_close = opts.onClose;
                    delete opts.onClose;
                }
                component.trigger("do-action", { action, options: opts });
            },
        };
        component.notification = {
            add(message, options) {
                const o = options || {};
                env.services.notification.notify({
                    type: o.type || "warning",
                    title: o.title || "",
                    message,
                    sticky: !!o.sticky,
                });
            },
        };
    }

    /** Legacy client action hosting an OWL 1 component (full-page, scrollable). */
    function makeClientAction(getComponent) {
        return AbstractAction.extend({
            start() {
                this.component = new ComponentWrapper(this, getComponent(), {});
                return this._super(...arguments).then(() => this.component.mount(this.el));
            },
        });
    }

    return { errorMessage, useLegacyServices, makeClientAction };
});
