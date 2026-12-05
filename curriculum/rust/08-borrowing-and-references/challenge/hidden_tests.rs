    fn owned(items: &[&str]) -> Vec<String> {
        items.iter().map(|s| s.to_string()).collect()
    }

    fn points_into(part: &str, whole: &str) -> bool {
        let start = whole.as_ptr() as usize;
        let at = part.as_ptr() as usize;
        at >= start && at + part.len() <= start + whole.len()
    }

    #[test]
    fn finds_the_longest_word_as_a_slice_of_the_text() {
        let text = String::from("a quick brown  fox jumps");
        let longest = longest_word(&text);
        assert_eq!(longest, "quick");
        assert!(points_into(longest, &text), "the result should borrow from the text");
        assert_eq!(longest_word("ab cd"), "ab");
        assert_eq!(longest_word("   "), "");
        assert_eq!(text.len(), 24, "the text is still usable");
    }

    #[test]
    fn counts_words_with_a_prefix_without_taking_them() {
        let words = owned(&["rustacean", "rusty", "go", "rust"]);
        assert_eq!(count_with_prefix(&words, "rust"), 3);
        assert_eq!(count_with_prefix(&words, "g"), 1);
        assert_eq!(count_with_prefix(&words, ""), 4);
        assert_eq!(count_with_prefix(&words[..0], "x"), 0);
        assert_eq!(words.len(), 4);
    }

    #[test]
    fn returns_the_first_error_as_a_borrowed_slice() {
        let lines = owned(&["INFO: start", "ERROR:   disk full  ", "ERROR: second"]);
        let error = first_error(&lines).expect("an error line exists");
        assert_eq!(error, "disk full");
        assert!(points_into(error, &lines[1]), "the result should borrow from the line, not allocate");
        assert_eq!(first_error(&owned(&["INFO", "error: lower case is not a match"])), None);
        assert_eq!(first_error(&owned(&["ERROR:"])), Some(""));
        assert_eq!(lines.len(), 3);
    }

    #[test]
    fn builds_initials() {
        assert_eq!(initials(&["ada", "", "grace hopper"]), "AG");
        assert_eq!(initials(&["élodie", "ßtraße"]), "ÉSS");
        assert_eq!(initials(&[]), "");
    }
