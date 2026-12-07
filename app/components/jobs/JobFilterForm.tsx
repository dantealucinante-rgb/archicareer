"use client";

import styles from "@/app/(marketing)/landing.module.css";

interface JobFilterFormProps {
    type: string;
    location: string;
    pay: string;
    sort: string;
    search: string;
}

export default function JobFilterForm({ type, location, pay, sort, search }: JobFilterFormProps) {
    return (
        <form
            method="get"
            className={styles.jobFilterBar}
            onChange={(e) => {
                const form = e.target.form;
                if (form) form.requestSubmit();
            }}
        >
            <div className={styles.jobFilterGroup}>
                <span className={styles.jobFilterLabel}>All</span>
                <select name="type" defaultValue={type} className={styles.jobFilterSelect}>
                    <option value="">Job Type</option>
                    <option value="internship">Internships</option>
                    <option value="job">Jobs</option>
                    <option value="competition">Competitions</option>
                </select>
            </div>
            <div className={styles.jobFilterGroup}>
                <span className={styles.jobFilterLabel}>Location</span>
                <input name="location" defaultValue={location} placeholder="Location" className={styles.jobFilterInput} />
            </div>
            <div className={styles.jobFilterGroup}>
                <span className={styles.jobFilterLabel}>Pay</span>
                <select name="pay" defaultValue={pay} className={styles.jobFilterSelect}>
                    <option value="">Salary</option>
                    <option value="paid">Paid</option>
                    <option value="unpaid">Unpaid</option>
                    <option value="not_disclosed">Not disclosed</option>
                </select>
            </div>
            <div className={styles.jobFilterGroup}>
                <span className={styles.jobFilterLabel}>Sort</span>
                <select name="sort" defaultValue={sort} className={styles.jobFilterSelect}>
                    <option value="newest">Newest</option>
                    <option value="oldest">Oldest</option>
                </select>
            </div>
            <div className={styles.jobFilterGroup}>
                <span className={styles.jobFilterLabel}>Search</span>
                <input name="search" defaultValue={search} placeholder="Search" className={styles.jobFilterInput} />
            </div>
        </form>
    );
}