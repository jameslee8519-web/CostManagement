package com.enterprise.ems.bootstrap;

import com.enterprise.ems.entity.*;
import com.enterprise.ems.repository.*;
import com.enterprise.ems.service.DemoUser;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

/**
 * デモ用サンプルデータ投入。force-reload=true のとき既存行を削除して再投入する。
 */
@Component
@Order(1)
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private static final DateTimeFormatter YM = DateTimeFormatter.ofPattern("yyyy-MM");

    private final DepartmentRepository departmentRepository;
    private final CustomerRepository customerRepository;
    private final ProjectCategoryRepository categoryRepository;
    private final CaseStatusMasterRepository caseStatusRepository;
    private final PersonRepository personRepository;
    private final ProjectRepository projectRepository;
    private final ResourcePlanRepository resourcePlanRepository;
    private final ActualEntryRepository actualEntryRepository;
    private final NoticeRepository noticeRepository;
    private final FavoriteRepository favoriteRepository;
    private final NoticeReadRepository noticeReadRepository;

    @Value("${app.seed.force-reload:false}")
    private boolean forceReload;

    @Override
    @Transactional
    public void run(String... args) {
        if (!forceReload && projectRepository.count() > 0) {
            log.info("サンプル投入をスキップ（既存プロジェクトあり）。再投入は app.seed.force-reload=true を指定してください。");
            return;
        }

        if (forceReload) {
            log.warn("app.seed.force-reload=true: 既存データを削除してサンプルを再投入します。");
            clearAll();
        }

        seed();
        log.info("サンプルデータの投入が完了しました（プロジェクト数: {}）。", projectRepository.count());
    }

    private void clearAll() {
        noticeReadRepository.deleteAll();
        favoriteRepository.deleteAll();
        actualEntryRepository.deleteAll();
        resourcePlanRepository.deleteAll();
        projectRepository.deleteAll();
        personRepository.deleteAll();
        noticeRepository.deleteAll();
        customerRepository.deleteAll();
        departmentRepository.deleteAll();
        categoryRepository.deleteAll();
        caseStatusRepository.deleteAll();
    }

    private void seed() {
        Department d1 = departmentRepository.save(Department.builder().name("第一開発部").code("D01").build());
        Department d2 = departmentRepository.save(Department.builder().name("第二開発部").code("D02").build());
        Department d3 = departmentRepository.save(Department.builder().name("基盤技術部").code("D03").build());
        Department d4 = departmentRepository.save(Department.builder().name("業務推進室").code("D04").build());
        Department d5 = departmentRepository.save(Department.builder().name("品質保証部").code("D05").build());
        Department d6 = departmentRepository.save(Department.builder().name("情報システム部").code("D06").build());

        Customer c1 = customerRepository.save(Customer.builder().name("株式会社アルファ").code("C-A01").contact("東京都港区").build());
        Customer c2 = customerRepository.save(Customer.builder().name("ベータ工業株式会社").code("C-B02").contact("大阪府大阪市").build());
        Customer c3 = customerRepository.save(Customer.builder().name("ガンマシステムズ").code("C-G03").contact("名古屋市").build());
        Customer c4 = customerRepository.save(Customer.builder().name("デルタ銀行様").code("C-D04").contact("法人向け基盤").build());
        Customer c5 = customerRepository.save(Customer.builder().name("イプシロン物流").code("C-E05").contact("WMS連携").build());

        ProjectCategory cat1 = categoryRepository.save(ProjectCategory.builder().name("受託開発").build());
        ProjectCategory cat2 = categoryRepository.save(ProjectCategory.builder().name("保守運用").build());
        ProjectCategory cat3 = categoryRepository.save(ProjectCategory.builder().name("社内ツール").build());
        ProjectCategory cat4 = categoryRepository.save(ProjectCategory.builder().name("コンサル").build());
        ProjectCategory cat5 = categoryRepository.save(ProjectCategory.builder().name("インフラ構築").build());

        CaseStatusMaster cs1 = caseStatusRepository.save(CaseStatusMaster.builder().name("要件定義").code("REQ").colorToken("muted").build());
        CaseStatusMaster cs2 = caseStatusRepository.save(CaseStatusMaster.builder().name("設計").code("DES").colorToken("default").build());
        CaseStatusMaster cs3 = caseStatusRepository.save(CaseStatusMaster.builder().name("実装").code("IMP").colorToken("warning").build());
        CaseStatusMaster cs4 = caseStatusRepository.save(CaseStatusMaster.builder().name("検収").code("ACC").colorToken("success").build());
        CaseStatusMaster cs5 = caseStatusRepository.save(CaseStatusMaster.builder().name("運用移行").code("OPS").colorToken("primary").build());

        List<Person> people = new ArrayList<>();
        people.add(personRepository.save(Person.builder().name("山田 太郎").departmentId(d1.getId()).email("yamada@example.local").roleTitle("リーダー").build()));
        people.add(personRepository.save(Person.builder().name("佐藤 花子").departmentId(d1.getId()).email("sato@example.local").roleTitle("SE").build()));
        people.add(personRepository.save(Person.builder().name("鈴木 一郎").departmentId(d2.getId()).email("suzuki@example.local").roleTitle("SE").build()));
        people.add(personRepository.save(Person.builder().name("高橋 美咲").departmentId(d2.getId()).email("takahashi@example.local").roleTitle("PM").build()));
        people.add(personRepository.save(Person.builder().name("伊藤 健").departmentId(d3.getId()).email("ito@example.local").roleTitle("インフラ").build()));
        people.add(personRepository.save(Person.builder().name("渡辺 誠").departmentId(d3.getId()).email("watanabe@example.local").roleTitle("DBA").build()));
        people.add(personRepository.save(Person.builder().name("中村 優").departmentId(d4.getId()).email("nakamura@example.local").roleTitle("調整").build()));
        people.add(personRepository.save(Person.builder().name("小林 翔").departmentId(d1.getId()).email("kobayashi@example.local").roleTitle("SE").build()));
        people.add(personRepository.save(Person.builder().name("加藤 凛").departmentId(d5.getId()).email("kato@example.local").roleTitle("QA").build()));
        people.add(personRepository.save(Person.builder().name("吉田 航").departmentId(d5.getId()).email("yoshida@example.local").roleTitle("テスト設計").build()));
        people.add(personRepository.save(Person.builder().name("松本 葵").departmentId(d6.getId()).email("matsumoto@example.local").roleTitle("情シス").build()));
        people.add(personRepository.save(Person.builder().name("井上 蓮").departmentId(d2.getId()).email("inoue@example.local").roleTitle("アーキテクト").build()));

        List<Project> projects = new ArrayList<>();
        projects.add(projectRepository.save(Project.builder()
                .code("PRJ-2026-001").name("基幹システム刷新フェーズ1")
                .customerId(c1.getId()).ownerId(people.get(0).getId()).departmentId(d1.getId())
                .categoryId(cat1.getId()).caseStatusId(cs3.getId())
                .startDate(LocalDate.of(2026, 1, 6)).endDate(LocalDate.of(2026, 9, 30))
                .projectStatus("進行中").notes("優先度高・週次報告").build()));
        projects.add(projectRepository.save(Project.builder()
                .code("PRJ-2026-002").name("販売管理クラウド移行")
                .customerId(c2.getId()).ownerId(people.get(3).getId()).departmentId(d2.getId())
                .categoryId(cat1.getId()).caseStatusId(cs2.getId())
                .startDate(LocalDate.of(2026, 2, 1)).endDate(LocalDate.of(2026, 12, 20))
                .projectStatus("進行中").notes("外部ベンダー連携あり").build()));
        projects.add(projectRepository.save(Project.builder()
                .code("PRJ-2025-088").name("ログ基盤保守")
                .customerId(c3.getId()).ownerId(people.get(4).getId()).departmentId(d3.getId())
                .categoryId(cat2.getId()).caseStatusId(cs4.getId())
                .startDate(LocalDate.of(2025, 4, 1)).endDate(LocalDate.of(2026, 3, 31))
                .projectStatus("進行中").notes("月次レポート提出").build()));
        projects.add(projectRepository.save(Project.builder()
                .code("PRJ-2025-040").name("社内ポータル改修")
                .customerId(c1.getId()).ownerId(people.get(6).getId()).departmentId(d4.getId())
                .categoryId(cat3.getId()).caseStatusId(cs1.getId())
                .startDate(LocalDate.of(2025, 10, 1)).endDate(LocalDate.of(2026, 2, 28))
                .projectStatus("完了").notes("クローズ済").build()));
        projects.add(projectRepository.save(Project.builder()
                .code("PRJ-2026-010").name("新規EC連携API")
                .customerId(c2.getId()).ownerId(people.get(2).getId()).departmentId(d2.getId())
                .categoryId(cat1.getId()).caseStatusId(cs3.getId())
                .startDate(LocalDate.of(2026, 3, 1)).endDate(LocalDate.of(2026, 7, 15))
                .projectStatus("計画中").notes("キックオフ待ち").build()));
        projects.add(projectRepository.save(Project.builder()
                .code("PRJ-2026-015").name("勘定系APIゲートウェイ")
                .customerId(c4.getId()).ownerId(people.get(10).getId()).departmentId(d6.getId())
                .categoryId(cat5.getId()).caseStatusId(cs2.getId())
                .startDate(LocalDate.of(2026, 1, 15)).endDate(LocalDate.of(2026, 8, 31))
                .projectStatus("進行中").notes("セキュリティレビュー実施中").build()));
        projects.add(projectRepository.save(Project.builder()
                .code("PRJ-2026-020").name("倉庫WMS連携バッチ")
                .customerId(c5.getId()).ownerId(people.get(3).getId()).departmentId(d2.getId())
                .categoryId(cat1.getId()).caseStatusId(cs5.getId())
                .startDate(LocalDate.of(2026, 2, 10)).endDate(LocalDate.of(2026, 6, 30))
                .projectStatus("進行中").notes("夜間バッチのみ").build()));
        projects.add(projectRepository.save(Project.builder()
                .code("PRJ-2025-120").name("データ分析PoC")
                .customerId(c3.getId()).ownerId(people.get(7).getId()).departmentId(d1.getId())
                .categoryId(cat4.getId()).caseStatusId(cs4.getId())
                .startDate(LocalDate.of(2025, 11, 1)).endDate(LocalDate.of(2026, 1, 31))
                .projectStatus("保留").notes("予算調整待ち").build()));
        projects.add(projectRepository.save(Project.builder()
                .code("PRJ-2026-030").name("モバイル勤怠アプリ")
                .customerId(c1.getId()).ownerId(people.get(0).getId()).departmentId(d1.getId())
                .categoryId(cat1.getId()).caseStatusId(cs1.getId())
                .startDate(LocalDate.of(2026, 4, 1)).endDate(LocalDate.of(2026, 11, 30))
                .projectStatus("進行中").notes("iOS/Android").build()));
        projects.add(projectRepository.save(Project.builder()
                .code("PRJ-2026-040").name("自動テスト基盤導入")
                .customerId(c1.getId()).ownerId(people.get(8).getId()).departmentId(d5.getId())
                .categoryId(cat3.getId()).caseStatusId(cs2.getId())
                .startDate(LocalDate.of(2026, 3, 20)).endDate(LocalDate.of(2026, 9, 15))
                .projectStatus("計画中").notes("CI連携予定").build()));
        projects.add(projectRepository.save(Project.builder()
                .code("PRJ-2025-060").name("ネットワーク刷新（拠点）")
                .customerId(c4.getId()).ownerId(people.get(4).getId()).departmentId(d3.getId())
                .categoryId(cat5.getId()).caseStatusId(cs4.getId())
                .startDate(LocalDate.of(2025, 8, 1)).endDate(LocalDate.of(2026, 4, 30))
                .projectStatus("完了").notes("全拠点完了").build()));

        Project p1 = projects.get(0);
        Project p2 = projects.get(1);
        Project p3 = projects.get(2);
        Project p6 = projects.get(5);
        Project p7 = projects.get(6);
        Project p9 = projects.get(8);
        Project p10 = projects.get(9);

        YearMonth base = YearMonth.of(2026, 4);
        for (int k = -5; k <= 3; k++) {
            String month = base.plusMonths(k).format(YM);
            addPlan(month, p1.getId(), people.get(0).getId(), "リーダー", 120, 85, "");
            addPlan(month, p1.getId(), people.get(1).getId(), "実装", 140, k % 2 == 0 ? 95 : 88, "");
            addPlan(month, p1.getId(), people.get(7).getId(), "実装", 100, 72, "サブタスク");
            addPlan(month, p2.getId(), people.get(3).getId(), "PM", 80, 55, "");
            addPlan(month, p2.getId(), people.get(2).getId(), "実装", 160, 115, "負荷高");
            addPlan(month, p2.getId(), people.get(10).getId(), "設計支援", 48, 42, "");
            addPlan(month, p3.getId(), people.get(4).getId(), "運用", 100, 70, "");
            addPlan(month, p3.getId(), people.get(5).getId(), "DB", 60, 35, "低負荷月あり");
            addPlan(month, p6.getId(), people.get(10).getId(), "情シス連携", 56, 48, "");
            addPlan(month, p7.getId(), people.get(2).getId(), "バッチ", 90, 102, "閑散期は低下");
            addPlan(month, p9.getId(), people.get(0).getId(), "モバイル", 96, 78, "");
            addPlan(month, p9.getId(), people.get(1).getId(), "モバイル", 110, 92, "");
            addPlan(month, p10.getId(), people.get(8).getId(), "QA", 72, 65, "");
            addPlan(month, p10.getId(), people.get(9).getId(), "自動化", 64, 58, "");
        }

        seedActuals(people, projects);
        seedNotices();
        seedFavorites(projects);
    }

    private void addPlan(String month, long projectId, long personId, String role, double hours, double util, String notes) {
        resourcePlanRepository.save(ResourcePlan.builder()
                .projectId(projectId).month(month).personId(personId).role(role)
                .plannedHours(hours).utilization(util).notes(notes.isEmpty() ? null : notes)
                .build());
    }

    private void seedActuals(List<Person> people, List<Project> projects) {
        Project p1 = projects.get(0);
        Project p2 = projects.get(1);
        Project p3 = projects.get(2);
        Project p6 = projects.get(5);
        Project p9 = projects.get(8);

        LocalDate[] dates = {
                LocalDate.of(2026, 4, 1), LocalDate.of(2026, 4, 2), LocalDate.of(2026, 4, 3),
                LocalDate.of(2026, 4, 4), LocalDate.of(2026, 4, 7), LocalDate.of(2026, 4, 8),
                LocalDate.of(2026, 3, 25), LocalDate.of(2026, 3, 26), LocalDate.of(2026, 3, 28),
                LocalDate.of(2026, 2, 10), LocalDate.of(2026, 2, 11), LocalDate.of(2026, 1, 20),
                LocalDate.of(2025, 12, 15), LocalDate.of(2025, 12, 16),
        };
        double[] hours = {8, 7.5, 9, 6.5, 8, 8, 7, 8.5, 6, 5.5, 9.5, 8, 7, 8};
        String[] phases = {"実装", "実装", "設計", "実装", "実装", "レビュー", "実装", "実装", "監視", "設計", "実装", "結合", "運用", "実装"};
        String[] statuses = {"確定", "確定", "未確認", "確定", "確定", "確定", "確定", "異常", "確定", "未確認", "異常", "確定", "確定", "確定"};
        long[] personIdx = {0, 1, 2, 0, 1, 7, 2, 2, 4, 3, 2, 10, 4, 1};
        Project[] projs = {p1, p1, p2, p1, p1, p1, p2, p2, p3, p2, p2, p6, p3, p9};

        for (int i = 0; i < dates.length; i++) {
            actualEntryRepository.save(ActualEntry.builder()
                    .date(dates[i])
                    .personId(people.get((int) personIdx[i]).getId())
                    .projectId(projs[i].getId())
                    .hours(hours[i])
                    .phase(phases[i])
                    .status(statuses[i])
                    .notes(i == 7 ? "工数超過" : i == 10 ? "見積差異" : null)
                    .build());
        }

        for (int d = 1; d <= 5; d++) {
            actualEntryRepository.save(ActualEntry.builder()
                    .date(LocalDate.of(2026, 3, d))
                    .personId(people.get(5).getId())
                    .projectId(p3.getId())
                    .hours((double) (6 + (d % 3)))
                    .phase("DB調査")
                    .status(d % 4 == 0 ? "未確認" : "確定")
                    .notes(null)
                    .build());
        }
    }

    private void seedNotices() {
        Notice n1 = noticeRepository.save(Notice.builder().title("【重要】稼働計画の締切について")
                .content("翌月分の計画は毎月25日までに登録してください。未登録の場合、ダッシュボード集計から除外されます。")
                .type("運用").createdAt(Instant.parse("2026-04-01T01:00:00Z")).build());
        noticeRepository.save(Notice.builder().title("メンテナンス予告")
                .content("4/20 22:00-24:00 の間、システム停止を予定しています。作業完了後にお知らせします。")
                .type("システム").createdAt(Instant.parse("2026-04-02T02:00:00Z")).build());
        noticeRepository.save(Notice.builder().title("実績入力テンプレート更新")
                .content("Excelテンプレート v3 を配布しました。旧版は4月末で廃止です。")
                .type("リリース").createdAt(Instant.parse("2026-04-03T03:00:00Z")).build());
        noticeRepository.save(Notice.builder().title("セキュリティ教育の受講依頼")
                .content("全社員対象のeラーニングを5月中に受講ください。")
                .type("運用").createdAt(Instant.parse("2026-04-04T04:30:00Z")).build());
        noticeRepository.save(Notice.builder().title("新マスタ「案件状態」の運用開始")
                .content("マスタ管理メニューから参照・編集可能です。コードの重複にご注意ください。")
                .type("リリース").createdAt(Instant.parse("2026-04-05T00:15:00Z")).build());
        noticeRepository.save(Notice.builder().title("長期休暇に伴う承認フロー")
                .content("ゴールデンウィーク期間中は代理承認者を設定してください。")
                .type("運用").createdAt(Instant.parse("2026-03-28T08:00:00Z")).build());
        noticeRepository.save(Notice.builder().title("APIレート制限の変更")
                .content("外部連携APIのしきい値を引き上げました。詳細はシステム設定を参照。")
                .type("システム").createdAt(Instant.parse("2026-03-20T10:00:00Z")).build());
        noticeRepository.save(Notice.builder().title("ダッシュボード指標の定義更新")
                .content("平均稼働率の算出対象月を「当月の計画行」に統一しました。")
                .type("リリース").createdAt(Instant.parse("2026-03-10T12:00:00Z")).build());

        noticeReadRepository.save(NoticeRead.builder().noticeId(n1.getId()).userId(DemoUser.ID).build());
    }

    private void seedFavorites(List<Project> projects) {
        favoriteRepository.save(Favorite.builder().userId(DemoUser.ID).projectId(projects.get(0).getId()).build());
        favoriteRepository.save(Favorite.builder().userId(DemoUser.ID).projectId(projects.get(1).getId()).build());
        favoriteRepository.save(Favorite.builder().userId(DemoUser.ID).projectId(projects.get(5).getId()).build());
        favoriteRepository.save(Favorite.builder().userId(DemoUser.ID).projectId(projects.get(8).getId()).build());
    }
}
