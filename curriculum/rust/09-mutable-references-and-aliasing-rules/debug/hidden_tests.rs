    #[test]
    fn doubles_every_value() {
        assert_eq!(doubled(vec![1, -2, 3]), vec![2, -4, 6]);
        assert!(doubled(Vec::new()).is_empty());
    }

    #[test]
    fn appends_halves_of_large_values() {
        let mut rows = vec![4, 12, 30];
        append_halves(&mut rows);
        assert_eq!(rows, vec![4, 12, 30, 6, 15]);
        let mut small = vec![1, 10];
        append_halves(&mut small);
        assert_eq!(small, vec![1, 10]);
    }

    #[test]
    fn transfers_between_accounts() {
        let mut balances = [100, 50, 0];
        transfer(&mut balances, 0, 2, 30);
        assert_eq!(balances, [70, 50, 30]);
        transfer(&mut balances, 1, 1, 20);
        assert_eq!(balances, [70, 50, 30], "a transfer to the same account changes nothing");
    }

    #[test]
    fn caps_values_in_place() {
        let mut values = [5, 12, -3, 40];
        cap_all(&mut values, 10);
        assert_eq!(values, [5, 10, -3, 10]);
    }
