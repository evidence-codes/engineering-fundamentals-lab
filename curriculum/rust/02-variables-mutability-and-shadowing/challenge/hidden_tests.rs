    #[test]
    fn parses_valid_temperatures() {
        assert_eq!(parse_temperature("21C"), Some(21));
        assert_eq!(parse_temperature("  -4C "), Some(-4));
        assert_eq!(parse_temperature("30 C"), Some(30));
    }

    #[test]
    fn rejects_invalid_temperatures() {
        assert_eq!(parse_temperature("21"), None);
        assert_eq!(parse_temperature("C"), None);
        assert_eq!(parse_temperature("hotC"), None);
        assert_eq!(parse_temperature("21F"), None);
        assert_eq!(parse_temperature(""), None);
    }

    #[test]
    fn computes_running_totals() {
        assert_eq!(running_totals(&[3, 4, -2]), vec![3, 7, 5]);
        assert_eq!(running_totals(&[]), Vec::<i32>::new());
    }

    #[test]
    fn max_readings_is_a_usize_constant_of_24() {
        let limit: usize = MAX_READINGS;
        assert_eq!(limit, 24);
    }

    #[test]
    fn running_totals_stop_at_the_limit() {
        let values = vec![1; 30];
        let totals = running_totals(&values);
        assert_eq!(totals.len(), 24);
        assert_eq!(*totals.last().unwrap(), 24);
    }
