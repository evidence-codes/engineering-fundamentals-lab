    #[test]
    fn percent_of_small_values() {
        assert_eq!(to_percent(30, 120), Some(25));
        assert_eq!(to_percent(1, 3), Some(33));
        assert_eq!(to_percent(0, 10), Some(0));
    }

    #[test]
    fn percent_does_not_overflow_for_large_inputs() {
        assert_eq!(to_percent(60_000, 60_000), Some(100));
        assert_eq!(to_percent(u16::MAX, u16::MAX), Some(100));
        assert_eq!(to_percent(32_768, u16::MAX), Some(50));
    }

    #[test]
    fn percent_rejects_invalid_inputs() {
        assert_eq!(to_percent(5, 0), None);
        assert_eq!(to_percent(11, 10), None);
    }

    #[test]
    fn finds_min_and_max() {
        assert_eq!(min_max([3, -1, 7, 0, 2]), (-1, 7));
        assert_eq!(min_max([4, 4, 4, 4, 4]), (4, 4));
        assert_eq!(min_max([i32::MIN, 0, 0, 0, i32::MAX]), (i32::MIN, i32::MAX));
    }

    #[test]
    fn classifies_characters() {
        assert_eq!(classify('7'), "digit");
        assert_eq!(classify('a'), "letter");
        assert_eq!(classify('é'), "letter");
        assert_eq!(classify(' '), "space");
        assert_eq!(classify('\n'), "space");
        assert_eq!(classify('🦀'), "other");
        assert_eq!(classify('-'), "other");
    }

    #[test]
    fn totals_without_overflow() {
        assert_eq!(checked_total(&[100, 100, 55]), Some(255));
        assert_eq!(checked_total(&[200, 100]), None);
        assert_eq!(checked_total(&[]), Some(0));
    }
