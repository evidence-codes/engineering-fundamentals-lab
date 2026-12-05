    #[test]
    fn detects_ready_states() {
        assert!(has_ready(&["idle", "ready"]));
        assert!(!has_ready(&["idle", "busy"]));
        assert!(!has_ready(&[]));
    }

    #[test]
    fn finds_the_first_negative() {
        assert_eq!(first_negative(&[3, -2, -7]), -2);
        assert_eq!(first_negative(&[1, 2]), 0);
    }

    #[test]
    fn counts_down_to_zero() {
        assert_eq!(count_down(3), vec![3, 2, 1, 0]);
        assert_eq!(count_down(0), vec![0]);
    }

    #[test]
    fn finds_indexes_or_none() {
        assert_eq!(index_of(&[5, 8, 5], 5), Some(0));
        assert_eq!(index_of(&[5, 8, 5], 8), Some(1));
        assert_eq!(index_of(&[5, 8, 5], 9), None);
    }
