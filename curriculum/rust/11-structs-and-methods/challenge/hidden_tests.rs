    #[test]
    fn cents_format_with_two_decimals() {
        assert_eq!(Cents(1205).format(), "12.05");
        assert_eq!(Cents(7).format(), "0.07");
        assert_eq!(Cents(0).format(), "0.00");
        assert_eq!(Cents(100_000).format(), "1000.00");
    }

    #[test]
    fn line_items_know_their_total() {
        let pen = LineItem::new("pen", Cents(150), 3);
        assert_eq!(pen, LineItem { sku: "pen".to_string(), unit: Cents(150), quantity: 3 });
        assert_eq!(pen.total(), Cents(450));
        assert_eq!(LineItem::new("big", Cents(u64::from(u32::MAX)), u32::MAX).total(), Cents(u64::from(u32::MAX) * u64::from(u32::MAX)));
    }

    #[test]
    fn adding_merges_lines_with_the_same_sku() {
        let mut cart = Cart::new();
        cart.add(LineItem::new("pen", Cents(150), 2));
        cart.add(LineItem::new("book", Cents(1299), 1));
        cart.add(LineItem::new("pen", Cents(999), 1));
        cart.add(LineItem::new("lamp", Cents(2500), 0));
        assert_eq!(cart.quantity_of("pen"), 3);
        assert_eq!(cart.quantity_of("book"), 1);
        assert_eq!(cart.quantity_of("lamp"), 0);
        assert_eq!(cart.total(), Cents(3 * 150 + 1299), "a merged line keeps its existing price");
    }

    #[test]
    fn removing_reports_what_was_removed() {
        let mut cart = Cart::new();
        cart.add(LineItem::new("pen", Cents(150), 3));
        cart.add(LineItem::new("book", Cents(1299), 1));
        assert_eq!(cart.remove("pen", 2), 2);
        assert_eq!(cart.quantity_of("pen"), 1);
        assert_eq!(cart.remove("pen", 5), 1);
        assert_eq!(cart.quantity_of("pen"), 0);
        assert_eq!(cart.remove("pen", 1), 0);
        assert_eq!(cart.remove("ghost", 1), 0);
        cart.add(LineItem::new("pen", Cents(200), 1));
        assert_eq!(cart.total(), Cents(1299 + 200), "a removed line is gone, so a new one starts at the new price");
    }

    #[test]
    fn checkout_consumes_the_cart_into_a_receipt() {
        let mut cart = Cart::new();
        cart.add(LineItem::new("pen", Cents(150), 2));
        cart.add(LineItem::new("book", Cents(1299), 1));
        let receipt = cart.checkout();
        assert_eq!(
            receipt,
            Receipt {
                lines: vec!["2 x pen @ 1.50 = 3.00".to_string(), "1 x book @ 12.99 = 12.99".to_string()],
                total: Cents(1599),
            }
        );
        assert_eq!(Cart::new().checkout(), Receipt { lines: vec![], total: Cents(0) });
    }
