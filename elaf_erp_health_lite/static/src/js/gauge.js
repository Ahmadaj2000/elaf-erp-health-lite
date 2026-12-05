odoo.define("elaf_erp_health_lite.gauge", function (require) {
    "use strict";
    // Odoo 14: no ES module transpiler; OWL 1 component in a legacy odoo.define module.
    const { Component } = owl;

    /** Semicircular SVG score gauge (0-100). Pure SVG, no chart library. */
    class ElafHcGauge extends Component {
        get offset() {
            const s = Math.max(0, Math.min(100, this.props.score || 0));
            return 100 - s;
        }
        get scoreText() {
            return this.props.available === false ? "–" : (Math.round((this.props.score || 0) * 10) / 10).toString();
        }
    }
    ElafHcGauge.template = "elaf_erp_health_lite.Gauge";
    ElafHcGauge.props = {
        score: { type: Number, optional: true },
        band: { type: String, optional: true },
        label: { type: String, optional: true },
        available: { type: Boolean, optional: true },
    };

    return { ElafHcGauge };
});
