    fn owned(items: &[&str]) -> Vec<String> {
        items.iter().map(|s| s.to_string()).collect()
    }

    #[test]
    fn normalises_words_in_place() {
        let mut words = owned(&["  Rust ", "", " GO", "   ", "ts"]);
        normalise_in_place(&mut words);
        assert_eq!(words, owned(&["rust", "go", "ts"]));
        let mut empty: Vec<String> = Vec::new();
        normalise_in_place(&mut empty);
        assert!(empty.is_empty());
    }

    #[test]
    fn adds_a_capped_bonus_without_overflow() {
        let mut scores = [10, 95, 120, u32::MAX - 1];
        add_bonus(&mut scores, 10, 100);
        assert_eq!(scores, [20, 100, 100, 100]);
        let mut big = [u32::MAX - 1];
        add_bonus(&mut big, 5, u32::MAX);
        assert_eq!(big, [u32::MAX]);
    }

    #[test]
    fn takes_the_log_without_copying() {
        let mut log = String::from("line one\nline two\n");
        let buffer = log.as_ptr();
        let contents = take_log(&mut log);
        assert_eq!(contents, "line one\nline two\n");
        assert_eq!(contents.as_ptr(), buffer, "the returned String should be the caller's buffer, not a copy");
        assert!(log.is_empty());
        log.push_str("again");
        assert_eq!(take_log(&mut log), "again");
    }

    #[test]
    fn moves_matching_strings_in_order() {
        let mut from = owned(&["err: disk", "ok", "err: net", "ok again"]);
        let mut to = owned(&["err: earlier"]);
        let net = from[2].as_ptr();
        move_matching(&mut from, &mut to, "err:");
        assert_eq!(from, owned(&["ok", "ok again"]));
        assert_eq!(to, owned(&["err: earlier", "err: disk", "err: net"]));
        assert_eq!(to[2].as_ptr(), net, "strings should be moved, not cloned");
        move_matching(&mut from, &mut to, "nothing");
        assert_eq!(from.len(), 2);
        assert_eq!(to.len(), 3);
    }
