    #[test]
    fn rounds_to_cents() {
        assert_eq!(round_cents(12.345), 12.35);
        assert_eq!(round_cents(2.0), 2.0);
        assert_eq!(round_cents(0.004), 0.0);
    }

    #[test]
    fn discounts_valid_prices() {
        assert_eq!(discounted_price(100.0, 15.0), Some(85.0));
        assert_eq!(discounted_price(19.99, 10.0), Some(17.99));
        assert_eq!(discounted_price(50.0, 0.0), Some(50.0));
        assert_eq!(discounted_price(50.0, 100.0), Some(0.0));
    }

    #[test]
    fn rejects_invalid_discounts() {
        assert_eq!(discounted_price(100.0, -1.0), None);
        assert_eq!(discounted_price(100.0, 100.5), None);
        assert_eq!(discounted_price(-5.0, 10.0), None);
        assert_eq!(discounted_price(100.0, f64::NAN), None);
    }

    #[test]
    fn shipping_has_weight_bands() {
        assert_eq!(shipping_cost(0.5, false), 4.0);
        assert_eq!(shipping_cost(1.0, false), 4.0);
        assert_eq!(shipping_cost(3.0, false), 8.0);
        assert_eq!(shipping_cost(5.0, false), 8.0);
        assert_eq!(shipping_cost(6.2, false), 11.0);
        assert_eq!(shipping_cost(7.0, false), 11.0);
    }

    #[test]
    fn express_doubles_shipping() {
        assert_eq!(shipping_cost(0.5, true), 8.0);
        assert_eq!(shipping_cost(6.2, true), 22.0);
    }

    #[test]
    fn totals_orders() {
        assert_eq!(order_total(&[19.99, 5.0], 10.0, 2.0, false), Some(30.49));
        assert_eq!(order_total(&[], 0.0, 0.2, true), Some(8.0));
        assert_eq!(order_total(&[10.0], 120.0, 1.0, false), None);
    }
