    #[test]
    fn scores_short_words_by_length() {
        assert_eq!(score_words(&["go", "rust"]), 6);
    }

    #[test]
    fn adds_the_bonus_for_long_words() {
        assert_eq!(score_words(&["rust", "borrowing"]), 4 + 9 + 2);
        assert_eq!(score_words(&[]), 0);
    }

    #[test]
    fn longest_prefers_the_first_word_on_ties() {
        assert_eq!(longest(&["ab", "cd", "e"]), "ab");
        assert_eq!(longest(&["a", "abc", "xyz"]), "abc");
        assert_eq!(longest(&[]), "");
    }
