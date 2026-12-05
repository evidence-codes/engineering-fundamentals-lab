    fn within(part: &str, whole: &str) -> bool {
        let start = whole.as_ptr() as usize;
        let at = part.as_ptr() as usize;
        at >= start && at + part.len() <= start + whole.len()
    }

    #[test]
    fn takes_the_middle_without_panicking() {
        let values = [1, 2, 3, 4, 5];
        let inner = middle(&values);
        assert_eq!(inner, &[2, 3, 4]);
        assert_eq!(inner.as_ptr(), values[1..].as_ptr(), "the result should be a view of the input");
        assert_eq!(middle(&[7, 8, 9]), &[8]);
        assert!(middle(&[1, 2]).is_empty());
        assert!(middle(&[]).is_empty());
    }

    #[test]
    fn truncates_by_characters() {
        assert_eq!(truncate_chars("héllo", 2), "hé");
        assert_eq!(truncate_chars("日本語テキスト", 3), "日本語");
        assert_eq!(truncate_chars("short", 10), "short");
        assert_eq!(truncate_chars("exact", 5), "exact");
        assert_eq!(truncate_chars("abc", 0), "");
        let text = String::from("crème brûlée");
        assert!(within(truncate_chars(&text, 4), &text));
    }

    #[test]
    fn splits_headers_into_borrowed_parts() {
        let line = String::from("Content-Type:  text/plain ");
        let (key, value) = header(&line).expect("a header");
        assert_eq!((key, value), ("Content-Type", "text/plain"));
        assert!(within(key, &line) && within(value, &line), "both parts should borrow from the line");
        assert_eq!(header("Time: 12:30"), Some(("Time", "12:30")));
        assert_eq!(header("X-Empty:"), Some(("X-Empty", "")));
        assert_eq!(header("no colon here"), None);
        assert_eq!(header("  : value"), None);
    }

    #[test]
    fn computes_moving_sums() {
        assert_eq!(moving_sums(&[1, 2, 3, 4], 2), vec![3, 5, 7]);
        assert_eq!(moving_sums(&[1, 2, 3, 4], 4), vec![10]);
        assert_eq!(moving_sums(&[1, 2, 3], 1), vec![1, 2, 3]);
        assert!(moving_sums(&[1, 2], 3).is_empty());
        assert!(moving_sums(&[1, 2], 0).is_empty());
        assert!(moving_sums(&[], 2).is_empty());
    }
