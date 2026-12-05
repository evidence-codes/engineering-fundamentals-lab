    #[test]
    fn first_word_returns_a_view_of_the_first_word() {
        assert_eq!(first_word("  hello world"), "hello");
        assert_eq!(first_word("single"), "single");
        assert_eq!(first_word("   "), "");
        assert_eq!(first_word(""), "");
    }

    #[test]
    fn first_word_borrows_from_its_input() {
        let owned = String::from("borrow checker");
        let word = first_word(&owned);
        let start = word.as_ptr() as usize - owned.as_ptr() as usize;
        assert_eq!(start, 0, "the result should point into the original string, not a copy");
        assert_eq!(word.len(), 6);
    }

    #[test]
    fn initials_upper_cases_each_word() {
        assert_eq!(initials("ada king lovelace"), "A.K.L.");
        assert_eq!(initials("  grace   hopper "), "G.H.");
        assert_eq!(initials("Linus"), "L.");
    }

    #[test]
    fn initials_of_blank_input_is_empty() {
        assert_eq!(initials(""), "");
        assert_eq!(initials("   "), "");
    }

    #[test]
    fn initials_handle_non_ascii_letters() {
        assert_eq!(initials("émile zola"), "É.Z.");
    }

    #[test]
    fn display_name_orders_and_trims() {
        assert_eq!(display_name(" Ada ", "Lovelace"), "Lovelace, Ada");
        assert_eq!(display_name("", " Hopper "), "Hopper");
        assert_eq!(display_name("   ", "Turing"), "Turing");
    }
