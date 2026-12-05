    #[test]
    fn multiplies_quantity_by_price() {
        assert!((order_total(3, 2.5) - 7.5).abs() < 1e-9);
        assert!((order_total(0, 9.99)).abs() < 1e-9);
    }

    #[test]
    fn formats_a_receipt() {
        assert_eq!(receipt(3, 2.5), "3 × 2.50 = 7.50");
    }

    #[test]
    fn formats_fractional_totals() {
        assert_eq!(receipt(4, 1.25), "4 × 1.25 = 5.00");
    }
