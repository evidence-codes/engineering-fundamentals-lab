    #[test]
    fn reports_fixed_sizes() {
        assert_eq!(stack_sizes(), [4, 24, 16]);
    }

    #[test]
    fn scales_a_copy_and_leaves_the_original() {
        let original = [(1, 2), (-3, 4), (0, 5)];
        let scaled = scale_points(original, 3);
        assert_eq!(scaled, [(3, 6), (-9, 12), (0, 15)]);
        assert_eq!(original, [(1, 2), (-3, 4), (0, 5)], "the caller's array is a separate copy");
        assert_eq!(scale_points(original, 0), [(0, 0); 3]);
    }

    #[test]
    fn repeats_each_word_in_place() {
        let words = vec![String::from("a"), String::from("bc")];
        assert_eq!(repeat_each(&words, 2), vec!["a", "a", "bc", "bc"]);
        assert_eq!(repeat_each(&words, 1), vec!["a", "bc"]);
        assert!(repeat_each(&words, 0).is_empty());
        assert_eq!(words, vec!["a", "bc"], "the input is unchanged");
    }

    #[test]
    fn keeps_the_original_and_the_edit() {
        let (backup, edited) = edit_with_backup(String::from("cat sat on cat"), "cat", "dog");
        assert_eq!(backup, "cat sat on cat");
        assert_eq!(edited, "dog sat on dog");
        let (backup, edited) = edit_with_backup(String::from("plain"), "x", "y");
        assert_eq!((backup.as_str(), edited.as_str()), ("plain", "plain"));
    }

    #[test]
    fn the_backup_is_the_original_allocation_moved_not_copied() {
        let doc = String::from("draft text that is long enough to matter");
        let original_heap = doc.as_ptr();
        let (backup, edited) = edit_with_backup(doc, "draft", "final");
        assert_eq!(backup.as_ptr(), original_heap, "the backup should be the caller's String moved out, not a clone");
        assert_ne!(edited.as_ptr(), original_heap);
    }
