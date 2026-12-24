pipeline {
  agent { label 'madie' }

  options {
    buildDiscarder(logRotator(numToKeepStr: '20'))
    timeout(time: 12, unit: 'HOURS')
  }

  parameters {
    choice(
      choices: [
        'cy:parallel:test','cy:parallel:test:ui:smoketests','cy:parallel:test:ui:smoketests:headless','cy:parallel:dev:ui:smoketests',
        'cy:parallel:test:ui:508','cy:parallel:test:ui:508:headless','cy:parallel:dev:ui:508','cy:parallel:dev:ui:508:headless',
        'cy:parallel:test:all:tests','test:specific:files:parallel','test:specific:files:parallel:headless','dev:specific:files:parallel','dev:specific:files:parallel:headless','dev:all:ui:tests','dev:all:tests',
        'dev:ui:smoketests','dev:ui:508','dev:ui:508:headed','dev:ui:cqllibrary:cqlEditor','dev:ui:cqllibrary','dev:ui:measure:cqlEditor',
        'dev:measure:editMeasure:ui:tests','dev:ui:testCases:testCasePopulationValues',
        'dev:ui:cqllibrary:versionAndDraft','dev:all:services:tests','dev:services:measureService:tests',
        'dev:services:cqlLibrariesService:tests','dev:services:cqlTranslatorService:tests',
        'dev:services:terminologyService:tests','dev:ui:testCases','test:all:tests:headed','test:all:tests',
        'test:all:ui:tests','test:all:services:tests','test:services:measureservice:testcaseexport',
        'test:services:measureservice:measureversion','test:ui:smoketests','test:ui:smoketests:headed',
        'test:ui:508','test:ui:508:headed',
        'test:ui:testcases','test:ui:cqllibrary:cqllibrarydelete',
        'test:ui:smoketests:endtoend:cohortepisodeencounter',
        'test:ui:smoketests:endtoend:proportionepisode',
        'test:ui:smoketests:endtoend:CVPatientWithStratification',
        'test:ui:smoketests:endtoend:RatioEpisodeSingleIPNoMO',
        'test:ui:testcases:versionedmeasure:VersionedMeasure_CreateEditDeleteTestCase',
        'test:ui:measure:qdmexportvalidations',
        'impl:all:tests','impl:all:ui:tests','impl:all:services:tests','impl:ui:smoketests','impl:debug:pipeline',
        'test:staged:full','test:staged:ui','test:staged:specific','test:staged:smoke','dev:staged:smoke','build:container-only'
      ],
      description: 'Choose the Test script to run, or build:container-only to rebuild and publish the Cypress image without tests.',
      name: 'TEST_SCRIPT'
    )
    text(
      name: 'MANUAL_SPEC_LIST',
      defaultValue: '',
      description: 'Optional newline-separated Cypress spec files. Required for test:staged:specific; also used by the test: and dev:specific:files selections.'
    )
    choice(name: 'BUILD_CONTAINER', description: 'Rebuild Cypress Container? build:container-only always rebuilds it.', choices: ['no','yes'])
  }

  environment {
    AWS_ACCOUNT = credentials('HCQIS_dev')

    // ---------- DEV creds ----------
    CYPRESS_DEV_USERNAME            = credentials('CYPRESS_TEST_USERNAME')
    CYPRESS_DEV_USERNAME2           = credentials('CYPRESS_TEST_USERNAME2')
    CYPRESS_DEV_USERNAME3           = credentials('CYPRESS_TEST_USERNAME3')
    CYPRESS_DEV_USERNAME4           = credentials('CYPRESS_TEST_USERNAME4')
    CYPRESS_DEV_PASSWORD            = credentials('CYPRESS_TEST_PASSWORD')
    CYPRESS_DEV_PASSWORD2           = credentials('CYPRESS_TEST_PASSWORD2')
    CYPRESS_DEV_PASSWORD3           = credentials('CYPRESS_TEST_PASSWORD3')
    CYPRESS_DEV_PASSWORD4           = credentials('CYPRESS_TEST_PASSWORD4')
    CYPRESS_DEV_ALT_USERNAME        = credentials('CYPRESS_TEST_ALT_USERNAME')
    CYPRESS_DEV_ALT_USERNAME2       = credentials('CYPRESS_TEST_ALT_USERNAME2')
    CYPRESS_DEV_ALT_USERNAME3       = credentials('CYPRESS_TEST_ALT_USERNAME3')
    CYPRESS_DEV_ALT_PASSWORD        = credentials('CYPRESS_TEST_ALT_PASSWORD')
    CYPRESS_DEV_ALT_PASSWORD2       = credentials('CYPRESS_TEST_ALT_PASSWORD2')
    CYPRESS_DEV_ALT_PASSWORD3       = credentials('CYPRESS_TEST_ALT_PASSWORD3')
    CYPRESS_DEV_MEASURESHARING_API_KEY     = credentials('CYPRESS_DEV_MEASURESHARING_API_KEY')
    CYPRESS_DEV_DELETEMEASUREADMIN_API_KEY = credentials('CYPRESS_DEV_DELETEMEASUREADMIN_API_KEY')
    CYPRESS_DEV_ADMIN_API_KEY       = credentials('CYPRESS_DEV_ADMIN_API_KEY')

    // ---------- TEST creds ----------
    CYPRESS_TEST_USERNAME           = credentials('CYPRESS_TEST_USERNAME')
    CYPRESS_TEST_USERNAME2          = credentials('CYPRESS_TEST_USERNAME2')
    CYPRESS_TEST_USERNAME3          = credentials('CYPRESS_TEST_USERNAME3')
    CYPRESS_TEST_USERNAME4          = credentials('CYPRESS_TEST_USERNAME4')
    CYPRESS_TEST_PASSWORD           = credentials('CYPRESS_TEST_PASSWORD')
    CYPRESS_TEST_PASSWORD2          = credentials('CYPRESS_TEST_PASSWORD2')
    CYPRESS_TEST_PASSWORD3          = credentials('CYPRESS_TEST_PASSWORD3')
    CYPRESS_TEST_PASSWORD4          = credentials('CYPRESS_TEST_PASSWORD4')
    CYPRESS_TEST_ALT_USERNAME       = credentials('CYPRESS_TEST_ALT_USERNAME')
    CYPRESS_TEST_ALT_USERNAME2      = credentials('CYPRESS_TEST_ALT_USERNAME2')
    CYPRESS_TEST_ALT_USERNAME3      = credentials('CYPRESS_TEST_ALT_USERNAME3')
    CYPRESS_TEST_ALT_PASSWORD       = credentials('CYPRESS_TEST_ALT_PASSWORD')
    CYPRESS_TEST_ALT_PASSWORD2      = credentials('CYPRESS_TEST_ALT_PASSWORD2')
    CYPRESS_TEST_ALT_PASSWORD3      = credentials('CYPRESS_TEST_ALT_PASSWORD3')
    CYPRESS_TEST_MEASURESHARING_API_KEY     = credentials('CYPRESS_TEST_MEASURESHARING_API_KEY')
    CYPRESS_TEST_DELETEMEASUREADMIN_API_KEY = credentials('CYPRESS_TEST_DELETEMEASUREADMIN_API_KEY')
    CYPRESS_TEST_ADMIN_API_KEY      = credentials('CYPRESS_TEST_ADMIN_API_KEY')
    CYPRESS_TEST_ADMIN_USERNAME             = credentials('CYPRESS_TEST_ADMIN_USERNAME')
    CYPRESS_TEST_ADMIN_PASSWORD             = credentials('CYPRESS_TEST_ADMIN_PASSWORD')

    // ---------- IMPL creds ----------
    CYPRESS_IMPL_USERNAME           = credentials('CYPRESS_IMPL_USERNAME')
    CYPRESS_IMPL_PASSWORD           = credentials('CYPRESS_IMPL_PASSWORD')
    CYPRESS_IMPL_ALT_USERNAME       = credentials('CYPRESS_IMPL_ALT_USERNAME')
    CYPRESS_IMPL_ALT_PASSWORD       = credentials('CYPRESS_IMPL_ALT_PASSWORD')
    CYPRESS_IMPL_MEASURESHARING_API_KEY     = credentials('CYPRESS_IMPL_MEASURESHARING_API_KEY')
    CYPRESS_IMPL_DELETEMEASUREADMIN_API_KEY = credentials('CYPRESS_IMPL_DELETEMEASUREADMIN_API_KEY')
    CYPRESS_IMPL_ADMIN_API_KEY      = credentials('CYPRESS_IMPL_ADMIN_API_KEY')

    // ---------- VSAC ----------
    CYPRESS_VSAC_API_KEY            = credentials('CYPRESS_VSAC_API_KEY')

    // ---------- MADiE OAuth ----------
    CYPRESS_DEV_MADIE_CLIENTID      = credentials('CYPRESS_DEV_MADIE_CLIENTID')
    CYPRESS_DEV_MADIE_CODECHALLENGE = credentials('CYPRESS_DEV_MADIE_CODECHALLENGE')
    CYPRESS_DEV_MADIE_REDIRECTURI   = credentials('CYPRESS_DEV_MADIE_REDIRECTURI')
    CYPRESS_DEV_MADIE_AUTHURI       = credentials('CYPRESS_DEV_MADIE_AUTHURI')
    CYPRESS_MADIE_CODEVERIFIER      = credentials('CYPRESS_MADIE_CODEVERIFIER')

    CYPRESS_TEST_MADIE_CLIENTID     = credentials('CYPRESS_TEST_MADIE_CLIENTID')
    CYPRESS_TEST_MADIE_REDIRECTURI  = credentials('CYPRESS_TEST_MADIE_REDIRECTURI')
    CYPRESS_TEST_MADIE_AUTHURI      = credentials('CYPRESS_TEST_MADIE_AUTHURI')

    CYPRESS_IMPL_MADIE_CLIENTID     = credentials('CYPRESS_IMPL_MADIE_CLIENTID')
    CYPRESS_IMPL_MADIE_REDIRECTURI  = credentials('CYPRESS_IMPL_MADIE_REDIRECTURI')
    CYPRESS_IMPL_MADIE_AUTHURI      = credentials('CYPRESS_IMPL_MADIE_AUTHURI')

    // ---------- Misc ----------
    CYPRESS_REPORT_BUCKET           = credentials('CYPRESS_REPORT_BUCKET')
    NODE_OPTIONS                    = credentials('NODE_OPTIONS')
    PROFILE = 'dev-madie'
  }

  stages {

    stage('ECR Login') {
      steps {
        sh '''
          aws --profile ${PROFILE} ecr get-login-password --region us-east-1 \
          | docker login --username AWS --password-stdin ${AWS_ACCOUNT}.dkr.ecr.us-east-1.amazonaws.com
        '''
      }
    }

    stage('Build Cypress Container') {
      when { expression { params.BUILD_CONTAINER == 'yes' || params.TEST_SCRIPT == 'build:container-only' } }
      steps {
        sh '''
          docker build --no-cache --pull -t madie-dev-cypress-ecr .
          docker tag madie-dev-cypress-ecr:latest ${AWS_ACCOUNT}.dkr.ecr.us-east-1.amazonaws.com/madie-dev-cypress-ecr:latest
          docker push ${AWS_ACCOUNT}.dkr.ecr.us-east-1.amazonaws.com/madie-dev-cypress-ecr:latest
        '''
      }
    }

    stage('Staged Setup') {
      when { expression { params.TEST_SCRIPT.startsWith('test:staged:') || params.TEST_SCRIPT == 'dev:staged:smoke' } }
      agent {
        docker {
          image "${env.AWS_ACCOUNT}.dkr.ecr.us-east-1.amazonaws.com/madie-dev-cypress-ecr:latest"
          args "-u 0 -v $HOME/.npm:/.npm -v $HOME/.cache/Cypress:/root/.cache/Cypress"
          reuseNode true
        }
      }
      steps {
        sh '''
          cd "$WORKSPACE"
          npm ci --no-audit --no-fund
          npx cypress install
          npx cypress verify
          npm run delete:reports
          rm -rf "$WORKSPACE/artifacts/staged-ci"
          rm -rf "$WORKSPACE/ci-artifacts"
          if [ -n "${MANUAL_SPEC_LIST:-}" ]; then
            printf '%s\\n' "${MANUAL_SPEC_LIST}" | tr -d '\\r' | sed 's/^[[:space:]]*//;s/[[:space:]]*$//;/^$/d' > "$WORKSPACE/test-files.txt"
          fi
          node scripts/resolve-spec-list.js "$TEST_SCRIPT" "$WORKSPACE/planned-specs-$BUILD_NUMBER.txt"
        '''
        slackSend(color: "#ffff00", message: "#${env.BUILD_NUMBER} (<${env.BUILD_URL}Open>) - ${params.TEST_SCRIPT} Tests Started")
      }
    }

    stage('Staged Service') {
      when { expression { params.TEST_SCRIPT == 'test:staged:full' } }
      agent {
        docker {
          image "${env.AWS_ACCOUNT}.dkr.ecr.us-east-1.amazonaws.com/madie-dev-cypress-ecr:latest"
          args "-u 0 -v $HOME/.npm:/.npm -v $HOME/.cache/Cypress:/root/.cache/Cypress"
          reuseNode true
        }
      }
      steps {
        catchError(buildResult: 'SUCCESS', stageResult: 'FAILURE', catchInterruptions: true) {
          sh 'CYPRESS_STAGE_CONFIG=test timeout 8h node scripts/run-staged-ci.js full service'
        }
      }
    }

    stage('Staged Smoke') {
      when {
        expression {
          ['test:staged:full', 'test:staged:ui', 'test:staged:smoke', 'dev:staged:smoke'].contains(params.TEST_SCRIPT) &&
            (params.TEST_SCRIPT != 'test:staged:full' || fileExists('artifacts/staged-ci/service/outcome.json'))
        }
      }
      agent {
        docker {
          image "${env.AWS_ACCOUNT}.dkr.ecr.us-east-1.amazonaws.com/madie-dev-cypress-ecr:latest"
          args "-u 0 -v $HOME/.npm:/.npm -v $HOME/.cache/Cypress:/root/.cache/Cypress"
          reuseNode true
        }
      }
      steps {
        catchError(buildResult: 'SUCCESS', stageResult: 'FAILURE', catchInterruptions: true) {
          sh '''
            case "$TEST_SCRIPT" in
              test:staged:full) CYPRESS_STAGE_CONFIG=test timeout 8h node scripts/run-staged-ci.js full smoke ;;
              test:staged:ui) CYPRESS_STAGE_CONFIG=test timeout 8h node scripts/run-staged-ci.js ui smoke ;;
              test:staged:smoke) CYPRESS_STAGE_CONFIG=test timeout 8h node scripts/run-staged-ci.js smoke smoke ;;
              dev:staged:smoke) CYPRESS_STAGE_CONFIG=dev timeout 8h node scripts/run-staged-ci.js smoke smoke ;;
            esac
          '''
        }
      }
    }

    stage('Staged UI') {
      when {
        expression {
          ['test:staged:full', 'test:staged:ui'].contains(params.TEST_SCRIPT) &&
            fileExists('artifacts/staged-ci/smoke/outcome.json')
        }
      }
      agent {
        docker {
          image "${env.AWS_ACCOUNT}.dkr.ecr.us-east-1.amazonaws.com/madie-dev-cypress-ecr:latest"
          args "-u 0 -v $HOME/.npm:/.npm -v $HOME/.cache/Cypress:/root/.cache/Cypress"
          reuseNode true
        }
      }
      steps {
        catchError(buildResult: 'SUCCESS', stageResult: 'FAILURE', catchInterruptions: true) {
          sh '''
            if [ "$TEST_SCRIPT" = "test:staged:ui" ]; then
              CYPRESS_STAGE_CONFIG=test timeout 8h node scripts/run-staged-ci.js ui ui
            else
              CYPRESS_STAGE_CONFIG=test timeout 8h node scripts/run-staged-ci.js full ui
            fi
          '''
        }
      }
    }

    stage('Staged Reviewer UI') {
      when {
        expression {
          ['test:staged:full', 'test:staged:ui'].contains(params.TEST_SCRIPT) &&
            fileExists('artifacts/staged-ci/ui/outcome.json') && fileExists('artifacts/staged-ci/smoke/outcome.json')
        }
      }
      agent {
        docker {
          image "${env.AWS_ACCOUNT}.dkr.ecr.us-east-1.amazonaws.com/madie-dev-cypress-ecr:latest"
          args "-u 0 -v $HOME/.npm:/.npm -v $HOME/.cache/Cypress:/root/.cache/Cypress"
          reuseNode true
        }
      }
      steps {
        catchError(buildResult: 'SUCCESS', stageResult: 'FAILURE', catchInterruptions: true) {
          sh '''
            if [ "$TEST_SCRIPT" = "test:staged:ui" ]; then
              CYPRESS_STAGE_CONFIG=test timeout 8h node scripts/run-staged-ci.js ui constrained-ui
            else
              CYPRESS_STAGE_CONFIG=test timeout 8h node scripts/run-staged-ci.js full constrained-ui
            fi
          '''
        }
      }
    }

    stage('Staged Specific') {
      when { expression { params.TEST_SCRIPT == 'test:staged:specific' } }
      agent {
        docker {
          image "${env.AWS_ACCOUNT}.dkr.ecr.us-east-1.amazonaws.com/madie-dev-cypress-ecr:latest"
          args "-u 0 -v $HOME/.npm:/.npm -v $HOME/.cache/Cypress:/root/.cache/Cypress"
          reuseNode true
        }
      }
      steps {
        catchError(buildResult: 'SUCCESS', stageResult: 'FAILURE', catchInterruptions: true) {
          sh 'CYPRESS_STAGE_CONFIG=test timeout 8h node scripts/run-staged-ci.js specific specific'
        }
      }
    }

    stage('Run Tests') {
      when { expression { params.TEST_SCRIPT != 'build:container-only' && !params.TEST_SCRIPT.startsWith('test:staged:') && params.TEST_SCRIPT != 'dev:staged:smoke' } }
      agent {
        docker {
          image "${env.AWS_ACCOUNT}.dkr.ecr.us-east-1.amazonaws.com/madie-dev-cypress-ecr:latest"
          args "-u 0 -v $HOME/.npm:/.npm -v $HOME/.cache/Cypress:/root/.cache/Cypress"
          reuseNode true
        }
      }
      steps {
        sh '''
          cd "$WORKSPACE"
          echo "Installing locked dependencies in $WORKSPACE ..."
          npm ci --no-audit --no-fund
          npx cypress install
          npx cypress verify
        '''

        slackSend(color: "#ffff00", message: "#${env.BUILD_NUMBER} (<${env.BUILD_URL}Open>) - ${params.TEST_SCRIPT} Tests Started")

        catchError(buildResult: 'SUCCESS', stageResult: 'FAILURE', catchInterruptions: true) {
          sh '''
            cd "$WORKSPACE"
            # Per-run report: start clean
            npm run delete:reports
            if [ -n "${MANUAL_SPEC_LIST:-}" ]; then
              echo "Writing MANUAL_SPEC_LIST to $WORKSPACE/test-files.txt"
              printf '%s\\n' "${MANUAL_SPEC_LIST}" \
                | tr -d '\\r' \
                | sed 's/^[[:space:]]*//;s/[[:space:]]*$//;/^$/d' \
                > "$WORKSPACE/test-files.txt"
              echo "Manual spec list contains $(wc -l < "$WORKSPACE/test-files.txt") spec(s):"
              cat "$WORKSPACE/test-files.txt"
            fi
            node scripts/resolve-spec-list.js "$TEST_SCRIPT" "$WORKSPACE/planned-specs-$BUILD_NUMBER.txt"
            set +e
            timeout 8h npm run "$TEST_SCRIPT"
            TEST_STATUS=$?
            if [ "$TEST_STATUS" -eq 124 ]; then
              echo "Initial Cypress run exceeded the 8h timeout."
              sh scripts/ci-diagnostics.sh
            fi
            exit "$TEST_STATUS"
          '''
        }

        // Initial failures list and human-readable failure details
        sh '''
          cd "$WORKSPACE"
          if [ "${TEST_SCRIPT#test:staged:}" != "${TEST_SCRIPT}" ] || [ "${TEST_SCRIPT}" = "dev:staged:smoke" ]; then
            echo "Staged CI writes phase-local failure details; skipping legacy combined failure extraction."
            exit 0
          fi
          PLANNED_SPECS_FILE="$WORKSPACE/planned-specs-$BUILD_NUMBER.txt" \
          node scripts/extract-failure-details.js \
            "$WORKSPACE/failures-$BUILD_NUMBER.txt" \
            "$WORKSPACE/failure-details-$BUILD_NUMBER.html" \
            "$WORKSPACE/failure-summary-$BUILD_NUMBER.json" \
            "Initial run failures"
        '''

        // Initial per-run Mochawesome bundle
        sh '''
          cd "$WORKSPACE"
          if [ "${TEST_SCRIPT#test:staged:}" != "${TEST_SCRIPT}" ] || [ "${TEST_SCRIPT}" = "dev:staged:smoke" ]; then
            echo "Staged CI archives a Mochawesome bundle per phase; skipping the legacy combined bundle."
            exit 0
          fi
          if ls "$WORKSPACE"/cypress/results/*.json >/dev/null 2>&1; then
            npm run combine:reports
            npm run generateOne:report
            tar -czf "$WORKSPACE/mochawesome-initial-$BUILD_NUMBER.tar.gz" -C "$WORKSPACE/mochawesome-report/" .
          else
            echo "No mochawesome JSON for initial run; creating empty bundle."
            : > "$WORKSPACE/mochawesome-initial-$BUILD_NUMBER.tar.gz" || true
          fi
        '''

        // Ensure rerun lists exist
        sh '''
          if [ "${TEST_SCRIPT#test:staged:}" != "${TEST_SCRIPT}" ] || [ "${TEST_SCRIPT}" = "dev:staged:smoke" ]; then
            echo "Staged CI does not create legacy rerun placeholders."
            exit 0
          fi
          : > "$WORKSPACE/failures-rerun1-$BUILD_NUMBER.txt"
          : > "$WORKSPACE/failures-rerun2-$BUILD_NUMBER.txt"
          printf '<!doctype html><title>Rerun #1 failures</title><p>No rerun performed.</p>\\n' > "$WORKSPACE/failure-details-rerun1-$BUILD_NUMBER.html"
          printf '<!doctype html><title>Rerun #2 failures</title><p>No rerun performed.</p>\\n' > "$WORKSPACE/failure-details-rerun2-$BUILD_NUMBER.html"
          printf '{"runLabel":"Rerun #1 failures","failedSpecCount":0,"failedTestCount":0,"failureTypes":{},"topErrorSignatures":[],"failures":[]}\\n' > "$WORKSPACE/failure-summary-rerun1-$BUILD_NUMBER.json"
          printf '{"runLabel":"Rerun #2 failures","failedSpecCount":0,"failedTestCount":0,"failureTypes":{},"topErrorSignatures":[],"failures":[]}\\n' > "$WORKSPACE/failure-summary-rerun2-$BUILD_NUMBER.json"
        '''
      }
    }

    stage('Legacy Global Retries (Skipped for Staged CI)') {
      when { expression { !params.TEST_SCRIPT.startsWith('test:staged:') && params.TEST_SCRIPT != 'dev:staged:smoke' && params.TEST_SCRIPT != 'build:container-only' } }
      agent {
        docker {
          image "${env.AWS_ACCOUNT}.dkr.ecr.us-east-1.amazonaws.com/madie-dev-cypress-ecr:latest"
          args "-u 0 -v $HOME/.npm:/.npm -v $HOME/.cache/Cypress:/root/.cache/Cypress"
          reuseNode true
        }
      }
      steps {
        sh '''
          set -e
          cd "$WORKSPACE"

          if [ "${TEST_SCRIPT#test:staged:}" != "${TEST_SCRIPT}" ] || [ "${TEST_SCRIPT}" = "dev:staged:smoke" ]; then
            echo "Legacy global retries skipped: staged CI already performs phase-local retries."
            exit 0
          fi

          case "${TEST_SCRIPT}" in
            test:ui:508|test:ui:508:headed|dev:ui:508|dev:ui:508:headed|cy:parallel:test:ui:508|cy:parallel:test:ui:508:headless|cy:parallel:dev:ui:508|cy:parallel:dev:ui:508:headless)
              echo "Accessibility runs do not retry deterministic violations."
              : > "$WORKSPACE/mochawesome-rerun1-$BUILD_NUMBER.tar.gz"
              : > "$WORKSPACE/mochawesome-rerun2-$BUILD_NUMBER.tar.gz"
              exit 0
              ;;
          esac

          npx cypress install
          npx cypress verify

          # Determine which rerun script to use based on the initial TEST_SCRIPT
          case "${TEST_SCRIPT}" in
            impl:*)
              RERUN_SCRIPT="impl:rerun:failures"
              ;;
            *)
              RERUN_SCRIPT="test:specific:failed-tests"
              ;;
          esac
          echo "Using rerun script: ${RERUN_SCRIPT}"

          if [ ! -s "$WORKSPACE/failures-$BUILD_NUMBER.txt" ]; then
            echo "No initial failures found. Skipping reruns."
            : > "$WORKSPACE/mochawesome-rerun1-$BUILD_NUMBER.tar.gz" || true
            : > "$WORKSPACE/mochawesome-rerun2-$BUILD_NUMBER.tar.gz" || true
            exit 0
          fi

          echo '=== RERUN #1 ==='
          npm run delete:reports
          rm -f "$WORKSPACE/mochawesome.json" || true
          rm -rf "$WORKSPACE/mochawesome-report" || true
          : > "$WORKSPACE/test-files.txt"
          cat "$WORKSPACE/failures-$BUILD_NUMBER.txt" > "$WORKSPACE/test-files.txt"
          rm -rf "$WORKSPACE/runner-results"/* || true
          mkdir -p "$WORKSPACE/runner-results"

          # Run the rerun — for IMPL, invoke cypress directly from the shell
          # (bypasses Node wrapper which triggers Cypress 15 reporter serialization bug)
          case "${TEST_SCRIPT}" in
            impl:*)
              SPEC_LIST=$(cat "$WORKSPACE/test-files.txt" | tr '\n' ',' | sed 's/,$//')
              echo "IMPL rerun specs: ${SPEC_LIST}"
              set +e
              NO_COLOR=1 timeout 2h npx cypress run --env configFile=impl --spec "${SPEC_LIST}" --browser chrome
              RERUN_STATUS=$?
              set -e
              ;;
            *)
              set +e
              FAILED_TEST_SUMMARY="$WORKSPACE/failure-summary-$BUILD_NUMBER.json" \
                RERUN_TARGETING_FILE="$WORKSPACE/rerun-targeting-1-$BUILD_NUMBER.json" \
                CYPRESS_RERUN_CONFIG=test \
                CYPRESS_RERUN_PARALLEL_THREADS=3 \
                timeout 4h npm run ${RERUN_SCRIPT}
              RERUN_STATUS=$?
              set -e
              ;;
          esac
          if [ "${RERUN_STATUS:-0}" -eq 124 ]; then
            echo "Rerun #1 exceeded the 4h timeout."
            sh scripts/ci-diagnostics.sh
          fi

          # Extract failures and human-readable failure details from rerun #1
          PLANNED_SPECS_FILE="$WORKSPACE/failures-$BUILD_NUMBER.txt" \
          RERUN_TARGETING_FILE="$WORKSPACE/rerun-targeting-1-$BUILD_NUMBER.json" \
          node scripts/extract-failure-details.js \
            "$WORKSPACE/failures-rerun1-$BUILD_NUMBER.txt" \
            "$WORKSPACE/failure-details-rerun1-$BUILD_NUMBER.html" \
            "$WORKSPACE/failure-summary-rerun1-$BUILD_NUMBER.json" \
            "Rerun #1 failures"

          if ls "$WORKSPACE"/cypress/results/*.json >/dev/null 2>&1; then
            npm run combine:reports
            npm run generateOne:report
            tar -czf "$WORKSPACE/mochawesome-rerun1-$BUILD_NUMBER.tar.gz" -C "$WORKSPACE/mochawesome-report/" .
          else
            echo "WARNING: No mochawesome JSON for rerun #1 (possible crash). Carrying forward previous failures."
            cp "$WORKSPACE/failures-$BUILD_NUMBER.txt" "$WORKSPACE/failures-rerun1-$BUILD_NUMBER.txt"
            cp "$WORKSPACE/failure-details-$BUILD_NUMBER.html" "$WORKSPACE/failure-details-rerun1-$BUILD_NUMBER.html"
            cp "$WORKSPACE/failure-summary-$BUILD_NUMBER.json" "$WORKSPACE/failure-summary-rerun1-$BUILD_NUMBER.json"
            : > "$WORKSPACE/mochawesome-rerun1-$BUILD_NUMBER.tar.gz" || true
          fi

          if [ ! -s "$WORKSPACE/failures-rerun1-$BUILD_NUMBER.txt" ]; then
            echo 'No failures left after RERUN #1 – skipping RERUN #2.'
            : > "$WORKSPACE/mochawesome-rerun2-$BUILD_NUMBER.tar.gz" || true
            exit 0
          fi

          INITIAL_FAILURES=$(wc -l < "$WORKSPACE/failures-$BUILD_NUMBER.txt")
          RERUN1_FAILURES=$(wc -l < "$WORKSPACE/failures-rerun1-$BUILD_NUMBER.txt")
          if [ "$RERUN1_FAILURES" -ge "$INITIAL_FAILURES" ]; then
            echo "Rerun #1 did not reduce failed specs (${INITIAL_FAILURES} -> ${RERUN1_FAILURES}); skipping RERUN #2."
            cp "$WORKSPACE/failures-rerun1-$BUILD_NUMBER.txt" "$WORKSPACE/failures-rerun2-$BUILD_NUMBER.txt"
            cp "$WORKSPACE/failure-details-rerun1-$BUILD_NUMBER.html" "$WORKSPACE/failure-details-rerun2-$BUILD_NUMBER.html"
            cp "$WORKSPACE/failure-summary-rerun1-$BUILD_NUMBER.json" "$WORKSPACE/failure-summary-rerun2-$BUILD_NUMBER.json"
            : > "$WORKSPACE/mochawesome-rerun2-$BUILD_NUMBER.tar.gz" || true
            exit 0
          fi

          echo '=== RERUN #2 ==='
          npm run delete:reports
          rm -f "$WORKSPACE/mochawesome.json" || true
          rm -rf "$WORKSPACE/mochawesome-report" || true
          : > "$WORKSPACE/test-files.txt"
          cat "$WORKSPACE/failures-rerun1-$BUILD_NUMBER.txt" > "$WORKSPACE/test-files.txt"
          rm -rf "$WORKSPACE/runner-results"/* || true
          mkdir -p "$WORKSPACE/runner-results"

          # Run the rerun — for IMPL, invoke cypress directly from the shell
          case "${TEST_SCRIPT}" in
            impl:*)
              SPEC_LIST=$(cat "$WORKSPACE/test-files.txt" | tr '\n' ',' | sed 's/,$//')
              echo "IMPL rerun specs: ${SPEC_LIST}"
              set +e
              NO_COLOR=1 timeout 2h npx cypress run --env configFile=impl --spec "${SPEC_LIST}" --browser chrome
              RERUN_STATUS=$?
              set -e
              ;;
            *)
              set +e
              FAILED_TEST_SUMMARY="$WORKSPACE/failure-summary-rerun1-$BUILD_NUMBER.json" \
                RERUN_TARGETING_FILE="$WORKSPACE/rerun-targeting-2-$BUILD_NUMBER.json" \
                CYPRESS_RERUN_CONFIG=test \
                CYPRESS_RERUN_PARALLEL_THREADS=3 \
                timeout 4h npm run ${RERUN_SCRIPT}
              RERUN_STATUS=$?
              set -e
              ;;
          esac
          if [ "${RERUN_STATUS:-0}" -eq 124 ]; then
            echo "Rerun #2 exceeded the 4h timeout."
            sh scripts/ci-diagnostics.sh
          fi

          # Extract failures and human-readable failure details from rerun #2
          PLANNED_SPECS_FILE="$WORKSPACE/failures-rerun1-$BUILD_NUMBER.txt" \
          RERUN_TARGETING_FILE="$WORKSPACE/rerun-targeting-2-$BUILD_NUMBER.json" \
          node scripts/extract-failure-details.js \
            "$WORKSPACE/failures-rerun2-$BUILD_NUMBER.txt" \
            "$WORKSPACE/failure-details-rerun2-$BUILD_NUMBER.html" \
            "$WORKSPACE/failure-summary-rerun2-$BUILD_NUMBER.json" \
            "Rerun #2 failures"

          if ls "$WORKSPACE"/cypress/results/*.json >/dev/null 2>&1; then
            npm run combine:reports
            npm run generateOne:report
            tar -czf "$WORKSPACE/mochawesome-rerun2-$BUILD_NUMBER.tar.gz" -C "$WORKSPACE/mochawesome-report/" .
          else
            echo "WARNING: No mochawesome JSON for rerun #2 (possible crash). Carrying forward previous failures."
            cp "$WORKSPACE/failures-rerun1-$BUILD_NUMBER.txt" "$WORKSPACE/failures-rerun2-$BUILD_NUMBER.txt"
            cp "$WORKSPACE/failure-details-rerun1-$BUILD_NUMBER.html" "$WORKSPACE/failure-details-rerun2-$BUILD_NUMBER.html"
            cp "$WORKSPACE/failure-summary-rerun1-$BUILD_NUMBER.json" "$WORKSPACE/failure-summary-rerun2-$BUILD_NUMBER.json"
            : > "$WORKSPACE/mochawesome-rerun2-$BUILD_NUMBER.tar.gz" || true
          fi
        '''
      }
    }

    stage('Reports') {
      when { expression { params.TEST_SCRIPT != 'build:container-only' && !(params.TEST_SCRIPT.startsWith('test:staged:') || params.TEST_SCRIPT == 'dev:staged:smoke') } }
      agent {
        docker {
          image "${env.AWS_ACCOUNT}.dkr.ecr.us-east-1.amazonaws.com/madie-dev-cypress-ecr:latest"
          args "-u 0 -v $HOME/.npm:/.npm"
          reuseNode true
        }
      }
      steps {
        sh '''
          cd "$WORKSPACE"
          node scripts/summarize-failure-runs.js \
            "$WORKSPACE/failure-summary-$BUILD_NUMBER.json" \
            "$WORKSPACE/failure-summary-rerun1-$BUILD_NUMBER.json" \
            "$WORKSPACE/failure-summary-rerun2-$BUILD_NUMBER.json" \
            "$WORKSPACE/failure-trend-$BUILD_NUMBER.json" \
            "$WORKSPACE/failure-trend-$BUILD_NUMBER.md"
          node scripts/render-trend-summary.js \
            "$WORKSPACE/failure-trend-$BUILD_NUMBER.json" \
            slack > "$WORKSPACE/failure-trend-slack-$BUILD_NUMBER.txt"
          node scripts/render-trend-summary.js \
            "$WORKSPACE/failure-trend-$BUILD_NUMBER.json" \
            console > "$WORKSPACE/failure-trend-console-$BUILD_NUMBER.txt"
          cat "$WORKSPACE/failure-trend-console-$BUILD_NUMBER.txt"
        '''
        archiveArtifacts artifacts: "mochawesome-initial-${env.BUILD_NUMBER}.tar.gz, mochawesome-rerun1-${env.BUILD_NUMBER}.tar.gz, mochawesome-rerun2-${env.BUILD_NUMBER}.tar.gz, failures-${env.BUILD_NUMBER}.txt, failures-rerun1-${env.BUILD_NUMBER}.txt, failures-rerun2-${env.BUILD_NUMBER}.txt, failure-details-${env.BUILD_NUMBER}.html, failure-details-rerun1-${env.BUILD_NUMBER}.html, failure-details-rerun2-${env.BUILD_NUMBER}.html, failure-trend-${env.BUILD_NUMBER}.json, failure-trend-${env.BUILD_NUMBER}.md, failure-trend-slack-${env.BUILD_NUMBER}.txt, failure-trend-console-${env.BUILD_NUMBER}.txt", onlyIfSuccessful: false
      }
    }
  }

  post {
    always {
      script {
        if (params.TEST_SCRIPT.startsWith('test:staged:') || params.TEST_SCRIPT == 'dev:staged:smoke') {
          try {
            docker.image("${env.AWS_ACCOUNT}.dkr.ecr.us-east-1.amazonaws.com/madie-dev-cypress-ecr:latest").inside('-u 0') {
              sh 'npm run report:ci'
            }
          } catch (e) {
            echo "CI report generation failed: ${e}"
            env.STAGED_REPORT_ERROR = 'true'
          }
        }
      }
      script {
        boolean staged = params.TEST_SCRIPT.startsWith('test:staged:') || params.TEST_SCRIPT == 'dev:staged:smoke'
        String reportArtifacts = staged
          ? 'artifacts/staged-ci/**/*, ci-artifacts/*'
          : 'mochawesome-*.tar.gz, failures-*.txt, failure-details-*.html, failure-summary-*.json, failure-trend-*.json, failure-trend-*.md, failure-trend-*.txt, cypress/results/*.json, runner-results/*.json'
        try {
          archiveArtifacts artifacts: reportArtifacts, allowEmptyArchive: true, onlyIfSuccessful: false
        } catch (e) {
          echo "Artifact archiving failed: ${e}"
          env.STAGED_ARCHIVE_ERROR = 'true'
        }
      }
      script {
        try {
          String ws = env.WORKSPACE
          String bn = env.BUILD_NUMBER
          String trendPath = "${ws}/failure-trend-${bn}.json"
          String slackSummaryPath = "${ws}/failure-trend-slack-${bn}.txt"
          String consoleSummaryPath = "${ws}/failure-trend-console-${bn}.txt"

          def readList = { String p -> fileExists(p) ? readFile(p).readLines().findAll { it?.trim() } : [] }
          List<String> l0 = readList("${ws}/failures-${bn}.txt")
          List<String> l1 = readList("${ws}/failures-rerun1-${bn}.txt")
          List<String> l2 = readList("${ws}/failures-rerun2-${bn}.txt")

          int c0 = l0.size()
          int c1 = l1.size()
          int c2 = l2.size()

          boolean passed = (c0 == 0) || (c0 > 0 && c1 == 0) || (c1 > 0 && c2 == 0)

          String outcome =
            (c0 == 0) ? "✅ Passed on the initial run." :
            (c1 == 0) ? "✅ Passed after the 1st rerun. (initial: ${c0})" :
            (c2 == 0) ? "✅ Passed after the 2nd rerun. (initial: ${c0}, after rerun #1: ${c1})"
                       : "❌ Still failing after the 2nd rerun."

          String urlInit = "${env.BUILD_URL}artifact/mochawesome-initial-${bn}.tar.gz"
          String urlR1   = "${env.BUILD_URL}artifact/mochawesome-rerun1-${bn}.tar.gz"
          String urlR2   = "${env.BUILD_URL}artifact/mochawesome-rerun2-${bn}.tar.gz"
          String urlDetailsInit = "${env.BUILD_URL}artifact/failure-details-${bn}.html"
          String urlDetailsR1   = "${env.BUILD_URL}artifact/failure-details-rerun1-${bn}.html"
          String urlDetailsR2   = "${env.BUILD_URL}artifact/failure-details-rerun2-${bn}.html"
          String urlTrend       = "${env.BUILD_URL}artifact/failure-trend-${bn}.md"
          String initialReportLabel = 'initial'
          String rerun1ReportLabel = 'rerun1'
          String rerun2ReportLabel = 'rerun2'
          String normalizedSummary = ''
          String stagedHeadline = ''
          String countsBlock = """Counts:
• Initial failures: ${c0}
• After rerun #1:  ${c1}
• After rerun #2:  ${c2}"""
          String failureDetailsBlock = """Failure details:
• ${initialReportLabel}: ${urlDetailsInit}
• ${rerun1ReportLabel}: ${urlDetailsR1}
• ${rerun2ReportLabel}: ${urlDetailsR2}"""
          String trendBlock = """Failure trend:
• summary: ${urlTrend}"""

          if (fileExists(slackSummaryPath)) {
            normalizedSummary = readFile(slackSummaryPath).trim()
          }

          if (fileExists(consoleSummaryPath)) {
            echo readFile(consoleSummaryPath).trim()
          }

          if (fileExists(trendPath)) {
            String trendText = readFile(trendPath)
            if (trendText.contains('"outcome": "Passed on initial run"')) {
              outcome = '✅ Passed on initial run.'
              passed = true
            } else if (trendText.contains('"outcome": "Passed after rerun #1"')) {
              outcome = '✅ Passed after rerun #1.'
              passed = true
            } else if (trendText.contains('"outcome": "Passed after rerun #2"')) {
              outcome = '✅ Passed after rerun #2.'
              passed = true
            } else if (trendText.contains('"outcome": "Failures remained after rerun #2"')) {
              outcome = '❌ Failures remained after rerun #2.'
              passed = false
            }
          }

          if ((params.TEST_SCRIPT.startsWith('test:staged:') || params.TEST_SCRIPT == 'dev:staged:smoke')) {
            List<String> stagedPhases = params.TEST_SCRIPT == 'test:staged:ui'
              ? ['smoke', 'ui', 'constrained-ui']
              : (params.TEST_SCRIPT == 'test:staged:smoke' || params.TEST_SCRIPT == 'dev:staged:smoke')
                ? ['smoke']
              : params.TEST_SCRIPT == 'test:staged:specific'
                ? ['specific']
                : ['service', 'smoke', 'ui', 'constrained-ui']
            Map<String, String> stagedOutcomes = stagedPhases.collectEntries { phase ->
              String outcomePath = "${ws}/artifacts/staged-ci/${phase}/outcome.json"
              [(phase): fileExists(outcomePath) ? readFile(outcomePath) : null]
            }
            List<String> missingOutcomePhases = stagedPhases.findAll { !stagedOutcomes[it] }
            List<String> incompletePhases = stagedPhases.findAll { stagedOutcomes[it]?.contains('"reason"') }
            List<String> blockedPhases = stagedPhases.findAll { stagedOutcomes[it]?.contains('"blockedBy"') }
            List<String> failedTestPhases = stagedPhases.findAll { phase ->
              String phaseOutcome = stagedOutcomes[phase]
              phaseOutcome && !phaseOutcome.contains('"passed": true') && !phaseOutcome.contains('"reason"') && !phaseOutcome.contains('"blockedBy"')
            }
            boolean reportFailed = env.STAGED_REPORT_ERROR == 'true' || env.STAGED_ARCHIVE_ERROR == 'true'
            boolean stagedPassed = missingOutcomePhases.isEmpty() && incompletePhases.isEmpty() && blockedPhases.isEmpty() && failedTestPhases.isEmpty() && !reportFailed
            passed = stagedPassed
            currentBuild.result = stagedPassed ? 'SUCCESS' : 'FAILURE'
            stagedHeadline = stagedPassed ?
              "PASS — ${params.TEST_SCRIPT} completed" :
              missingOutcomePhases || incompletePhases || reportFailed ? "INCOMPLETE — ${params.TEST_SCRIPT}" : "FAIL — ${params.TEST_SCRIPT}"
            outcome = stagedPassed ?
              '✅ All staged phases passed.' :
              missingOutcomePhases ? "❌ Staged execution was incomplete: missing outcome for ${missingOutcomePhases.join(', ')}." :
              incompletePhases ? "❌ Staged execution was incomplete: ${incompletePhases.join(', ')} did not produce a complete Cypress result." :
              reportFailed ? '❌ Staged reporting or artifact archiving did not complete.' :
              "❌ Staged test failures remain after phase-local retries: ${failedTestPhases.join(', ')}. Blocked phases: ${blockedPhases.join(', ') || 'none'}."
            String stagedOutcomeLines = stagedPhases.collect { phase ->
              def outcomeText = stagedOutcomes[phase]
              if (!outcomeText) return "• ${phase}: no outcome file"
              def phaseData = new groovy.json.JsonSlurperClassic().parseText(outcomeText)
              String phaseStatus = phaseData.blockedBy ? 'BLOCKED' : phaseData.passed ? 'PASS' : phaseData.reason ? 'INCOMPLETE' : 'FAIL'
              if (!phaseData.initialMetrics) return "• ${phase}: ${phaseStatus}"
              int initialTotal = (phaseData.initialMetrics.testsPassing ?: 0) + (phaseData.initialMetrics.testsFailing ?: 0)
              int finalFailed = phaseData.finalMetrics?.testsFailing ?: 0
              int finalPassed = Math.max(0, initialTotal - finalFailed)
              int retryCount = Math.max(0, (phaseData.attempts?.size() ?: 0) - 1)
              return "• ${phase}: ${phaseStatus} — ${finalPassed} passed, ${finalFailed} failed, ${retryCount} retr${retryCount == 1 ? 'y' : 'ies'}"
            }.join('\n')
            countsBlock = stagedOutcomeLines
            normalizedSummary = ''
            trendBlock = ''
            List<String> summaryLinks = []
            if (fileExists("${ws}/ci-artifacts/confluence-summary.html")) {
              summaryLinks << "<${env.BUILD_URL}artifact/ci-artifacts/confluence-summary.html|Run summary>"
            }
            if (fileExists("${ws}/artifacts/staged-ci/summary.md")) {
              summaryLinks << "<${env.BUILD_URL}artifact/artifacts/staged-ci/summary.md|Phase details>"
            }
            normalizedSummary = summaryLinks.join(' · ')
            List<String> failedDetailLinks = []
            [
              [name: 'service', label: 'service'],
              [name: 'ui', label: 'UI'],
              [name: 'constrained-ui', label: 'reviewer UI'],
              [name: 'smoke', label: 'smoke'],
              [name: 'specific', label: 'specific files']
            ].each { phase ->
              String phaseOutcome = "${ws}/artifacts/staged-ci/${phase.name}/outcome.json"
              if (fileExists(phaseOutcome)) {
                String outcomeText = readFile(phaseOutcome)
                if (!outcomeText.contains('"passed": true') && !outcomeText.contains('"blockedBy"')) {
                  String finalAttempt = 'initial'
                  String finalAttemptMarker = '"finalAttempt": "'
                  int finalAttemptStart = outcomeText.indexOf(finalAttemptMarker)
                  if (finalAttemptStart >= 0) {
                    int valueStart = finalAttemptStart + finalAttemptMarker.length()
                    int valueEnd = outcomeText.indexOf('"', valueStart)
                    if (valueEnd > valueStart) finalAttempt = outcomeText.substring(valueStart, valueEnd)
                  }
                  String attemptUrl = "${env.BUILD_URL}artifact/artifacts/staged-ci/${phase.name}/${finalAttempt}/"
                  List<String> links = []
                  if (fileExists("${ws}/artifacts/staged-ci/${phase.name}/${finalAttempt}/failure-details.html")) {
                    links << "<${attemptUrl}failure-details.html|${phase.label} failures>"
                  }
                  if (fileExists("${ws}/artifacts/staged-ci/${phase.name}/${finalAttempt}/mochawesome-report/index.html")) {
                    links << "<${attemptUrl}mochawesome-report/index.html|test report>"
                  }
                  if (links) failedDetailLinks << "• ${links.join(' · ')}"
                }
              }
            }
            failureDetailsBlock = failedDetailLinks ? "Failure details:\n${failedDetailLinks.join('\n')}" : ''
          }

          String stagedMsg = """\
${stagedHeadline}
Outcome: ${outcome}

<${env.BUILD_URL}|Build>${normalizedSummary ? ' · ' + normalizedSummary : ''}

${countsBlock}

${failureDetailsBlock}
""".stripIndent()

          String msg = params.TEST_SCRIPT == 'build:container-only' ? """\
Container build completed
Outcome: ✅ Cypress container was rebuilt and pushed. No tests were run.

${env.JOB_NAME} #${bn} (<${env.BUILD_URL}Open>)
""".stripIndent() : (params.TEST_SCRIPT.startsWith('test:staged:') || params.TEST_SCRIPT == 'dev:staged:smoke') ? stagedMsg : """\
${passed ? "All test cases passed" : "Failures remain after 2nd rerun"}
Outcome: ${outcome}

${countsBlock}

${normalizedSummary ? normalizedSummary + "\n" : ""}

Reports:
• ${initialReportLabel}: ${urlInit}
• ${rerun1ReportLabel}: ${urlR1}
• ${rerun2ReportLabel}: ${urlR2}

${failureDetailsBlock}

${trendBlock}

${env.JOB_NAME} #${bn} (<${env.BUILD_URL}Open>)
""".stripIndent()

          currentBuild.result = passed ? 'SUCCESS' : 'FAILURE'
          slackSend(color: passed ? "#36a64f" : "#ff0000", message: msg)
        } catch (e) {
          echo "Post summary/Slack failed: ${e}"
          currentBuild.result = 'FAILURE'
          try {
            slackSend(color: '#ff0000', message: "❌ ${params.TEST_SCRIPT} report or Slack summary failed. <${env.BUILD_URL}|Open Jenkins build>.")
          } catch (notificationError) {
            echo "Fallback Slack notification failed: ${notificationError}"
          }
        }
      }
      cleanWs()
    }
  }
}
